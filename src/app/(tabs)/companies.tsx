import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Badge, Chip, FollowButton, H1, Screen, s } from '../../components/ui';
import { companies, companyStatus, industries } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C } from '../../lib/theme';

export default function CompaniesScreen() {
  const { p, toggleInd } = usePrefs();
  const list = companies.filter((c) => !p.inds.length || p.inds.includes(c.industry));
  return (
    <Screen>
      <H1 sub="フォローすると、締切や日程が更新されたときにお知らせします（通知は準備中）">企業一覧（{list.length}社）</H1>
      <View style={[s.chips, { marginBottom: 14 }]}>
        {industries.map((i) => (
          <Chip key={i} label={i} on={p.inds.includes(i)} onPress={() => toggleInd(i)} />
        ))}
      </View>
      {list.map((c) => {
        const st = companyStatus(c);
        return (
          <View key={c.slug} style={s.card}>
            <Link href={{ pathname: '/company/[slug]', params: { slug: c.slug } }} asChild>
              <Pressable>
                <View style={s.rowTop}>
                  <Text style={s.company}>
                    <Text style={{ color: C.sub, fontSize: 13 }}>{c.rank}位　</Text>
                    {c.name}
                  </Text>
                  <Text style={s.ind}>{c.industry}</Text>
                </View>
                <View style={s.rowBottom}>
                  {st === 'none' ? <Text style={s.dl}>日程は未公開</Text> : <Badge status={st} />}
                  {c.events.length ? <Text style={s.dl}>締切{c.events.length}件</Text> : null}
                </View>
              </Pressable>
            </Link>
            <FollowButton slug={c.slug} style={{ marginTop: 10 }} />
          </View>
        );
      })}
    </Screen>
  );
}
