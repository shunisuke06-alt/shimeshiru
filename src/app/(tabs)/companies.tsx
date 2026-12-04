import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Badge, Chip, Empty, FollowButton, PageHead, Screen, T } from '../../components/ui';
import { companies, companyStatus, fmt, industries, isPending, statusOf } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C, FONT, useLayout } from '../../lib/theme';

export default function CompaniesScreen() {
  const { p, toggleInd } = usePrefs();
  const L = useLayout();
  const [q, setQ] = useState('');
  const list = companies.filter((c) => (!p.inds.length || p.inds.includes(c.industry)) && (!q || c.name.includes(q)));
  return (
    <Screen>
      <PageHead title="企業一覧" sub="フォローした企業は、締切や日程が更新されたときにお知らせします（通知はアプリ版で提供予定）" />
      <View style={s.search}>
        <Ionicons name="search" size={17} color={C.faint} />
        <TextInput value={q} onChangeText={setQ} placeholder="企業名で探す" placeholderTextColor={C.faint} style={s.input} />
      </View>
      <View style={s.chips}>
        {industries.map((i) => <Chip key={i} label={i} on={p.inds.includes(i)} onPress={() => toggleInd(i)} />)}
      </View>
      <T style={s.n}>{list.length}社</T>
      {!list.length ? <Empty>該当する企業がありません。</Empty> : null}
      <View style={s.grid}>
        {list.map((c) => {
          const stt = companyStatus(c);
          const next = c.events.filter((e) => statusOf(e) !== 'closed')[0];
          return (
            <View key={c.slug} style={[s.card, { width: L.side ? '48.8%' : '100%' }]}>
              <Link href={{ pathname: '/company/[slug]', params: { slug: c.slug } }} asChild>
                <Pressable>
                  <View style={{ gap: 8 }}>
                  <View style={s.top}>
                    <View style={s.rank}><T style={s.rankN}>{c.rank}</T><T style={s.rankL}>位</T></View>
                    <View style={{ flex: 1 }}>
                      <T style={s.name} numberOfLines={1}>{c.name}</T>
                      <T style={s.ind}>{c.industry}</T>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={C.faint} />
                  </View>
                  <View style={s.status}>
                    {stt === 'none' ? <T style={s.none}>{isPending(c) ? '日程を確認中' : '日程は未公開'}</T> : <Badge status={stt} />}
                    {next ? <T style={s.next} numberOfLines={1}>次の締切 {fmt(next.deadline)}</T> : null}
                  </View>
                  </View>
                </Pressable>
              </Link>
              <FollowButton slug={c.slug} small style={{ marginTop: 12 }} />
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.wash, borderRadius: 999, paddingHorizontal: 14, height: 46 },
  input: { flex: 1, fontSize: 16, color: C.ink, fontFamily: FONT, outlineStyle: 'none' as any, height: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  n: { fontSize: 13, color: C.faint, marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  card: { backgroundColor: C.card, borderRadius: 10, padding: 16, borderWidth: 1, borderColor: C.line },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rank: { width: 44, height: 44, borderRadius: 10, backgroundColor: C.shuSoft, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  rankN: { fontSize: 17, fontWeight: '700', color: C.shuDeep },
  rankL: { fontSize: 10, color: C.shuDeep, marginTop: 5 },
  name: { fontSize: 16, fontWeight: '600' },
  ind: { fontSize: 12.5, color: C.sub, marginTop: 1 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  none: { fontSize: 12.5, color: C.faint },
  next: { fontSize: 13, color: C.sub, flexShrink: 1 },
});
