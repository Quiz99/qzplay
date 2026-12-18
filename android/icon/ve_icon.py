"""Vẽ icon kiểu kính iOS (khung kính hồng-xanh, nền đen, nút play gradient) -> res/ của app."""
import pathlib
from PIL import Image, ImageDraw, ImageFilter, ImageChops
HERE = pathlib.Path(__file__).resolve().parent
RES = HERE.parent / "res"
S = 1024

def grad(size, c1, c2, diag=True):
    w, h = size
    g = Image.new("RGBA", size)
    px = g.load()
    for y in range(h):
        for x in range(w):
            t = ((x + y) / (w + h)) if diag else y / h
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(4))
    return g

def rr(size, box, r):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle(box, r, fill=255)
    return m

def shift(m, dx, dy):
    out = Image.new(m.mode, m.size, 0)
    out.paste(m, (int(dx), int(dy)))
    return out

def layer(col, mask):
    """Lớp màu trong suốt theo mask (không bị trộn với nền đen)."""
    L = col.copy() if isinstance(col, Image.Image) else Image.new("RGBA", mask.size, col)
    L.putalpha(mask)
    return L

def neon(img, mask, c1, c2, S, width, glow):
    """Ống neon: lõi sáng gần trắng + màu rực + quầng sáng toả."""
    ring = ImageChops.subtract(mask, mask.filter(ImageFilter.MinFilter(width | 1)))
    col = grad((S, S), c1, c2)
    for blur, k in ((glow * 2.2, 1.4), (glow, 1.8)):
        img = Image.alpha_composite(img, layer(col, ring.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: min(255, v * k))))
    img.paste(col, (0, 0), ring)
    img.paste(Image.new("RGBA", (S, S), (255, 245, 255, 255)), (0, 0), ring.filter(ImageFilter.MinFilter(max(3, width // 2) | 1)).point(lambda v: v * 0.55))
    return img

def bevel(mask, d, blur):
    """Ánh sáng từ trên-trái: trả về (vùng sáng, vùng tối) ở mép khối."""
    hi = ImageChops.subtract(mask, shift(mask, d, d)).filter(ImageFilter.GaussianBlur(blur))
    lo = ImageChops.subtract(mask, shift(mask, -d, -d)).filter(ImageFilter.GaussianBlur(blur))
    return ImageChops.multiply(hi, mask), ImageChops.multiply(lo, mask)

def solid(c, S):
    return Image.new("RGBA", (S, S), c)

PINK = (255, 40, 170, 255); CYAN = (0, 220, 255, 255)

def tile(S):
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    b = int(S * 0.10); outer = (b, b, S - b, S - b - int(S * 0.02)); R = int(S * 0.23)
    om = rr((S, S), outer, R)
    # bóng đổ dưới khối + quầng màu
    sh = shift(om, 0, S * 0.03).filter(ImageFilter.GaussianBlur(S * 0.035)).point(lambda v: v * 0.55)
    img.paste(solid((20, 10, 40, 255), S), (0, 0), sh)
    gcol = grad((S, S), (255, 30, 170, 255), (0, 210, 255, 255))
    img = Image.alpha_composite(img, layer(gcol, om.filter(ImageFilter.GaussianBlur(S * 0.03))))
    img = Image.alpha_composite(img, layer(gcol, om.filter(ImageFilter.GaussianBlur(S * 0.012))))
    # vành kính dày
    img.paste(grad((S, S), (255, 50, 175, 255), (20, 200, 255, 255)), (0, 0), om)
    hi, lo = bevel(om, S * 0.03, S * 0.018)
    img.paste(solid((255, 255, 255, 255), S), (0, 0), hi.point(lambda v: min(170, v * 1.1)))
    img.paste(solid((70, 0, 110, 255), S), (0, 0), lo.point(lambda v: v * 1.1))
    # mép ngoài sáng mảnh
    edge = ImageChops.subtract(om, om.filter(ImageFilter.MinFilter(5)))
    img.paste(solid((255, 240, 255, 255), S), (0, 0), edge.point(lambda v: v * 0.8))
    # mặt kính đen lõm vào
    k = int(S * 0.065); inner = (outer[0] + k, outer[1] + k, outer[2] - k, outer[3] - k)
    im_ = rr((S, S), inner, R - k)
    img.paste(grad((S, S), (34, 26, 58, 255), (5, 5, 12, 255), diag=False), (0, 0), im_)
    # bóng trong (mép trên-trái tối = lõm), mép dưới-phải hắt sáng màu
    ins = ImageChops.subtract(im_, shift(im_, S * 0.025, S * 0.025)).filter(ImageFilter.GaussianBlur(S * 0.02))
    img.paste(solid((0, 0, 0, 255), S), (0, 0), ImageChops.multiply(ins, im_))
    ref = ImageChops.subtract(im_, shift(im_, -S * 0.02, -S * 0.02)).filter(ImageFilter.GaussianBlur(S * 0.015))
    img.paste(grad((S, S), (255, 90, 180, 255), (90, 200, 255, 255)), (0, 0), ImageChops.multiply(ref, im_).point(lambda v: v * 0.7))
    # ống neon quanh mặt kính
    img = neon(img, im_, PINK, CYAN, S, int(S * 0.018), S * 0.014)
    # nút play nổi
    cx, cy, h = S * 0.52, (inner[1] + inner[3]) / 2, S * 0.36
    tri = [(cx - h * 0.45, cy - h / 2), (cx + h * 0.55, cy), (cx - h * 0.45, cy + h / 2)]
    tm = Image.new("L", (S, S), 0)
    ImageDraw.Draw(tm).polygon(tri, fill=255)
    tm = tm.filter(ImageFilter.GaussianBlur(S * 0.014)).point(lambda v: 255 if v > 128 else 0)
    tglow = solid((255, 70, 170, 0), S); tglow.putalpha(tm.filter(ImageFilter.GaussianBlur(S * 0.04)).point(lambda v: v * 0.9))
    img = Image.alpha_composite(img, tglow)
    img.paste(solid((10, 0, 20, 255), S), (0, 0), shift(tm, S * 0.012, S * 0.02).filter(ImageFilter.GaussianBlur(S * 0.012)).point(lambda v: v * 0.6))
    x0, y0, x1, y1 = tm.getbbox()
    tg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    tg.paste(grad((x1 - x0, y1 - y0), (255, 100, 190, 255), (110, 180, 255, 255)), (x0, y0))
    img.paste(tg, (0, 0), tm)
    img = neon(img, tm, (255, 60, 190, 255), (90, 170, 255, 255), S, int(S * 0.012), S * 0.012)
    thi, tlo = bevel(tm, S * 0.018, S * 0.012)
    img.paste(solid((255, 235, 250, 255), S), (0, 0), thi.point(lambda v: min(255, v * 2)))
    img.paste(solid((70, 30, 140, 255), S), (0, 0), tlo.point(lambda v: v * 1.2))
    # đốm phản quang trên nút
    sp = Image.new("L", (S, S), 0)
    ImageDraw.Draw(sp).ellipse((x0 + S * 0.03, y0 + S * 0.07, x0 + S * 0.09, y0 + S * 0.16), fill=200)
    img.paste(solid((255, 255, 255, 255), S), (0, 0), ImageChops.multiply(sp.filter(ImageFilter.GaussianBlur(S * 0.012)), tm))
    # lớp phản chiếu kính chéo phủ cả khối
    gl = Image.new("L", (S, S), 0)
    ImageDraw.Draw(gl).polygon([(0, 0), (S * 0.95, 0), (S * 0.05, S * 0.62), (0, S * 0.62)], fill=26)
    img.paste(solid((255, 255, 255, 255), S), (0, 0), ImageChops.multiply(gl.filter(ImageFilter.GaussianBlur(S * 0.01)), om))
    top = Image.new("L", (S, S), 0)
    ImageDraw.Draw(top).rounded_rectangle((outer[0] + S * 0.05, outer[1] + S * 0.012, outer[2] - S * 0.05, outer[1] + S * 0.05), S * 0.03, fill=120)
    img.paste(solid((255, 255, 255, 255), S), (0, 0), ImageChops.multiply(top.filter(ImageFilter.GaussianBlur(S * 0.01)), om.filter(ImageFilter.MinFilter(9))))
    return img

big = tile(S)
big.save(HERE / "icon-1024.png")
# icon cũ (Android < 8): nền trong suốt
for name, px in [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]:
    d = RES / f"mipmap-{name}"; d.mkdir(exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(d / "ic_launcher.png")
    # lớp trước của icon thích ứng: ô kính nằm trong vùng an toàn 66/108
    fg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    inner = int(S * 0.86); fg.paste(big.resize((inner, inner), Image.LANCZOS), ((S - inner) // 2,) * 2)
    fp = int(px * 108 / 48)
    fg.resize((fp, fp), Image.LANCZOS).save(d / "ic_launcher_fg.png")
v = RES / "mipmap-anydpi-v26"; v.mkdir(exist_ok=True)
(v / "ic_launcher.xml").write_text('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
    '    <background android:drawable="@color/ic_bg" />\n    <foreground android:drawable="@mipmap/ic_launcher_fg" />\n</adaptive-icon>\n', encoding="utf-8")
c = RES / "values"; c.mkdir(exist_ok=True)
(c / "ic_colors.xml").write_text('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_bg">#F3F1F8</color>\n</resources>\n', encoding="utf-8")
# xem thử: icon trên nền sáng + trong khung tròn (như launcher)
prev = Image.new("RGBA", (1100, 560), (240, 240, 245, 255))
prev.alpha_composite(big.resize((480, 480), Image.LANCZOS), (30, 40))
ad = Image.new("RGBA", (S, S), (243, 241, 248, 255)); ad.alpha_composite(fg)
m = Image.new("L", (S, S), 0); ImageDraw.Draw(m).ellipse((0, 0, S, S), fill=255)
ad.putalpha(m); prev.alpha_composite(ad.resize((480, 480), Image.LANCZOS), (590, 40))
prev.save(HERE / "xem-thu.png")
print("ok")
