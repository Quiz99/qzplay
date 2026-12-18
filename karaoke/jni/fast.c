// Phát giọng hát qua OpenSL ES để đi thẳng vào bộ trộn nhanh (FastMixer) của loa. Âm thanh vào bằng push(), ra trong callback.
#include <SLES/OpenSLES.h>
#include <SLES/OpenSLES_Android.h>
#include <jni.h>
#include <pthread.h>
#include <string.h>

#define RATE 48000
#define CAP 24000
#define MAXB 1024
static short ring[CAP], out[2][MAXB];
static int head, size, block, target, filling, which, lowest, calls, gaps, trimmed, level;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static SLObjectItf engineObj, mixObj, playerObj;
static SLPlayItf play;
static SLAndroidSimpleBufferQueueItf queue;

static void fill(short *o) {
    pthread_mutex_lock(&lock);
    level = size;
    if (filling && size >= block + target) {
        int extra = size - block - target;          // tiếng dồn lúc mở loa: bỏ hết, bắt đầu từ mới nhất
        head = (head + extra) % CAP;
        size -= extra;
        filling = 0;
        lowest = CAP;
        calls = 0;
    }
    if (!filling && size < block) { filling = 1; gaps++; }
    if (filling) {
        memset(o, 0, block * 2);
    } else {
        for (int i = 0; i < block; i++) o[i] = ring[(head + i) % CAP];
        head = (head + block) % CAP;
        size -= block;
        if (size < lowest) lowest = size;
        if (++calls >= 100) {                       // khoảng nửa giây: lúc cạn nhất vẫn dư hơn mức dự phòng thì rút bớt, nối mềm
            int cut = lowest - target;
            if (cut > 960) {                        // dồn quá 20 ms (Wi-Fi nghẽn rồi ào tới): nhảy thẳng
                head = (head + cut) % CAP;
                size -= cut;
                trimmed += cut;
            } else if (cut > 24) {
                if (cut > 96) cut = 96;
                int n = block < 128 ? block : 128;
                if (size >= cut + n) {
                    for (int i = 0; i < n; i++) {
                        int a = ring[(head + i) % CAP], b = ring[(head + cut + i) % CAP];
                        ring[(head + cut + i) % CAP] = (short) ((a * (n - i) + b * i) / n);
                    }
                    head = (head + cut) % CAP;
                    size -= cut;
                    trimmed += cut;
                }
            }
            lowest = CAP;
            calls = 0;
        }
    }
    pthread_mutex_unlock(&lock);
}

static void again(SLAndroidSimpleBufferQueueItf q, void *x) {
    fill(out[which]);
    (*q)->Enqueue(q, out[which], block * 2);
    which ^= 1;
}

static void shut(void) {
    if (play) (*play)->SetPlayState(play, SL_PLAYSTATE_STOPPED);
    if (playerObj) (*playerObj)->Destroy(playerObj);
    if (mixObj) (*mixObj)->Destroy(mixObj);
    if (engineObj) (*engineObj)->Destroy(engineObj);
    playerObj = mixObj = engineObj = NULL;
    play = NULL;
    queue = NULL;
}

JNIEXPORT jboolean JNICALL Java_com_example_qzplay_r1karaoke_Fast_open(JNIEnv *e, jclass c, jint frames) {
    shut();
    block = frames < 64 ? 64 : frames > MAXB ? MAXB : frames;
    head = size = which = gaps = trimmed = calls = 0;
    filling = 1;
    SLEngineItf en;
    if (slCreateEngine(&engineObj, 0, NULL, 0, NULL, NULL) || (*engineObj)->Realize(engineObj, SL_BOOLEAN_FALSE)
        || (*engineObj)->GetInterface(engineObj, SL_IID_ENGINE, &en)
        || (*en)->CreateOutputMix(en, &mixObj, 0, NULL, NULL) || (*mixObj)->Realize(mixObj, SL_BOOLEAN_FALSE)) { shut(); return JNI_FALSE; }
    SLDataLocator_AndroidSimpleBufferQueue from = {SL_DATALOCATOR_ANDROIDSIMPLEBUFFERQUEUE, 2};
    SLDataFormat_PCM pcm = {SL_DATAFORMAT_PCM, 1, SL_SAMPLINGRATE_48, SL_PCMSAMPLEFORMAT_FIXED_16, SL_PCMSAMPLEFORMAT_FIXED_16, SL_SPEAKER_FRONT_CENTER, SL_BYTEORDER_LITTLEENDIAN};
    SLDataSource src = {&from, &pcm};
    SLDataLocator_OutputMix mix = {SL_DATALOCATOR_OUTPUTMIX, mixObj};
    SLDataSink sink = {&mix, NULL};
    const SLInterfaceID want[1] = {SL_IID_ANDROIDSIMPLEBUFFERQUEUE};
    const SLboolean need[1] = {SL_BOOLEAN_TRUE};
    if ((*en)->CreateAudioPlayer(en, &playerObj, &src, &sink, 1, want, need) || (*playerObj)->Realize(playerObj, SL_BOOLEAN_FALSE)
        || (*playerObj)->GetInterface(playerObj, SL_IID_PLAY, &play) || (*playerObj)->GetInterface(playerObj, SL_IID_ANDROIDSIMPLEBUFFERQUEUE, &queue)
        || (*queue)->RegisterCallback(queue, again, NULL)) { shut(); return JNI_FALSE; }
    again(queue, NULL);
    again(queue, NULL);
    return (*play)->SetPlayState(play, SL_PLAYSTATE_PLAYING) == SL_RESULT_SUCCESS;
}

JNIEXPORT void JNICALL Java_com_example_qzplay_r1karaoke_Fast_push(JNIEnv *e, jclass c, jshortArray a, jint n) {
    short tmp[MAXB];
    if (n > MAXB) n = MAXB;
    (*e)->GetShortArrayRegion(e, a, 0, n, tmp);
    pthread_mutex_lock(&lock);
    if (size + n <= CAP) {
        for (int i = 0; i < n; i++) ring[(head + size + i) % CAP] = tmp[i];
        size += n;
    }
    pthread_mutex_unlock(&lock);
}

JNIEXPORT void JNICALL Java_com_example_qzplay_r1karaoke_Fast_reserve(JNIEnv *e, jclass c, jint frames) { target = frames; }

JNIEXPORT void JNICALL Java_com_example_qzplay_r1karaoke_Fast_stats(JNIEnv *e, jclass c, jintArray a) {
    jint v[4] = {level, gaps, trimmed, block};
    (*e)->SetIntArrayRegion(e, a, 0, 4, v);
}

JNIEXPORT void JNICALL Java_com_example_qzplay_r1karaoke_Fast_close(JNIEnv *e, jclass c) { shut(); }
