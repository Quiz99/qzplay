"""R1 Link: theo IP loa qua MQTT (r1/<id>/state) thay vì gán cứng.

Mỗi entry phicomm_r1 gắn với một mã loa (option r1link_id). Chưa gắn thì:
  - chỉ có 1 entry phicomm_r1: gắn với loa đầu tiên báo về (chưa entry nào khác giữ);
  - nhiều entry: chỉ gắn khi IP loa báo về trùng host của entry.
Khi loa đã gắn báo IP khác host: cập nhật option host -> entry tự tải lại (update listener).
"""
from __future__ import annotations

import ipaddress
import json
import logging

from homeassistant.components import mqtt
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)
CONF_R1LINK_ID = "r1link_id"
TOPIC = "r1/+/state"


async def async_follow(hass: HomeAssistant, entry: ConfigEntry) -> None:
    if not await mqtt.async_wait_for_mqtt_client(hass):
        _LOGGER.debug("R1 Link: MQTT chưa cấu hình, bỏ qua theo IP")
        return

    @callback
    def _msg(msg) -> None:
        try:
            data = json.loads(msg.payload)
            rid, ip = str(data.get("id") or ""), str(data.get("ip") or "")
            if not rid or not ipaddress.ip_address(ip).is_private:
                return
        except (ValueError, TypeError):
            return
        merged = {**entry.data, **entry.options}
        host = str(merged.get(CONF_HOST, ""))
        bound = merged.get(CONF_R1LINK_ID)
        if bound and bound != rid:
            return
        if not bound:
            entries = hass.config_entries.async_entries(DOMAIN)
            if any(e.options.get(CONF_R1LINK_ID) == rid for e in entries if e.entry_id != entry.entry_id):
                return
            if len(entries) > 1 and ip != host:
                return
        new = {**entry.options, CONF_R1LINK_ID: rid, CONF_HOST: ip}
        if new == dict(entry.options):
            return
        _LOGGER.warning("R1 Link: loa %s đổi IP %s -> %s, cập nhật entry %s", rid, host, ip, entry.title)
        hass.config_entries.async_update_entry(entry, options=new)

    entry.async_on_unload(await mqtt.async_subscribe(hass, TOPIC, _msg))
