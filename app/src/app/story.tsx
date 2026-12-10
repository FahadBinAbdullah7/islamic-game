import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { StoryStage } from '@/components/StoryStage';
import { Button, C, Card, DuaBlock, Screen, Txt, s } from '@/components/ui';
import { buildDayStory, OCCASION_NAMES } from '@/content/occasions';
import { SCENES } from '@/content/scenes';
import { dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

export default function StoryScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { t, l, n, lang } = useT();
  const todayKey = dateKey(startOfDay(new Date()));
  const key = params.date ?? todayKey;
  const isToday = key === todayKey;
  const hijriOffset = useApp((x) => x.hijriOffset);
  const readScene = useApp((x) => x.readScene);
  const readList = useApp((x) => x.storyRead[key]) ?? [];

  const story = useMemo(() => buildDayStory(fromKey(key), hijriOffset), [key, hijriOffset]);
  const firstUnread = Math.max(0, story.scenes.findIndex((x) => !readList.includes(x)));
  const [i, setI] = useState(isToday ? firstUnread : 0);
  const [finished, setFinished] = useState(false);

  const scene = SCENES[story.scenes[i]];
  const last = i === story.scenes.length - 1;
  const isRead = readList.includes(scene.id);
  const h = story.hijri;

  // the character acts first; the narration + dua slide in when it finishes
  const [shownFor, setShownFor] = useState<string | null>(null);
  const shown = shownFor === scene.id;
  const reveal = useState(() => new Animated.Value(0))[0];
  const onActed = useCallback(() => setShownFor(scene.id), [scene.id]);
  useEffect(() => {
    reveal.setValue(0);
    if (shown) Animated.timing(reveal, { toValue: 1, duration: 450, useNativeDriver: true }).start();
  }, [shown, reveal]);

  const onRead = () => {
    let done = false;
    if (isToday && !isRead) done = readScene(key, scene.id, scene.duas, scene.occasion, story.scenes.length);
    if (done) setFinished(true);
    else if (!last) setI(i + 1);
    else router.back();
  };

  return (
    <Screen title={`${n(h.day)} ${HIJRI_MONTHS[lang][h.month - 1]}`}>
      {!isToday && <Txt style={[s.muted, { textAlign: 'center' }]}>{t('previewOnly')}</Txt>}

      {/* progress dots */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
        {story.scenes.map((id, k) => (
          <Pressable key={id} onPress={() => setI(k)} hitSlop={6}>
            <View
              style={{
                width: k === i ? 18 : 8, height: 8, borderRadius: 4,
                backgroundColor: readList.includes(id) ? C.gold : k === i ? C.text : C.line,
              }}
            />
          </Pressable>
        ))}
      </View>

      <StoryStage key={scene.id} scene={scene} onDone={onActed} />

      {scene.occasion && (
        <Txt style={{ color: C.gold, fontWeight: '600' }}>
          ✦ {story.occasions.map((o) => l(OCCASION_NAMES[o])).join(' · ')}
        </Txt>
      )}
      <Txt style={[s.h1, { fontSize: 22 }]}>{l(scene.title)}</Txt>

      {shown && (
        <Animated.View style={{ gap: 14, opacity: reveal, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
          <Txt style={{ fontSize: 16, lineHeight: 25, opacity: 0.92 }}>{l(scene.text)}</Txt>
          {scene.duas.map((id) => (
            <Card key={id}>
              <DuaBlock id={id} />
            </Card>
          ))}
          {finished ? (
            <Card style={{ borderColor: C.green, gap: 12 }}>
              <Txt style={{ color: C.green, fontSize: 16, fontWeight: '600', textAlign: 'center' }}>🌿 {t('storyDone')}</Txt>
              <Button label={t('garden')} onPress={() => router.replace('/garden')} />
            </Card>
          ) : (
            <Button label={isRead || !isToday ? (last ? t('finish') : t('next')) : t('readIt')} onPress={onRead} />
          )}
        </Animated.View>
      )}
      <Txt style={[s.muted, { textAlign: 'center', fontSize: 11 }]}>{t('reviewNote')}</Txt>
    </Screen>
  );
}
