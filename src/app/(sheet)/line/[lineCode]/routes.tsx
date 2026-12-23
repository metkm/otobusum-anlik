import { LegendList, type LegendListRef } from '@legendapp/list/react-native'
import { TrueSheet } from '@lodev09/react-native-true-sheet'
import { useTrueSheetNavigation } from '@lodev09/react-native-true-sheet/navigation/expo-router'
import { useLocalSearchParams } from 'expo-router'
import { t } from 'i18next'
import { useEffect, useRef } from 'react'
import { View } from 'react-native'
import { Path, Svg } from 'react-native-svg'
import { useCSSVariable } from 'uniwind'
import { useShallow } from 'zustand/shallow'

import { ThemeProvider } from '@/components/provider/ThemeProvider'
import { UBadge, UButton } from '@/components/u'
import { UNativeGestureHandlerRootView } from '@/components/u/native/UNativeGestureHandlerRootView'
import { useGroupItem } from '@/composables'
import { useLineBuses, useLineRoutes } from '@/composables/query'
import { GroupItemContext } from '@/composables/useGroupItem'
import { useTransitStore } from '@/stores'
import type { Route } from '@/types/route'
import { latLngToSvgPath } from '@/utils/latLngToSvgPath'

const ROUTE_PATH_WIDTH = 82
const ROUTE_PATH_HEIGHT = 52

const RouteItem = ({
  isSelected,
  item,
  busCount,
}: {
  isSelected: boolean
  item: Route
  busCount: number
}) => {
  const setRoute = useTransitStore(useShallow((state) => state.setRoute))
  const { code } = useGroupItem()
  const colorPrimary = useCSSVariable('--color-primary')

  const handlePress = () => {
    setRoute(code, item.code)
    void TrueSheet.dismissAll()
  }

  const badgeVariant = isSelected ? 'soft' : 'outline'
  const variant = isSelected ? 'soft' : 'ghost'
  const color = isSelected ? 'primary' : 'neutral'

  const [from, to] = item.name.split('-')

  const d = item.path ? latLngToSvgPath(item.path, ROUTE_PATH_WIDTH, ROUTE_PATH_HEIGHT) : ''

  return (
    <UButton
      label={item.name}
      onPress={handlePress}
      variant={variant}
      color={color}
      className="shrink"
    >
      <View className="shrink grow">
        <View className="flex-row items-center">
          <UButton.Text>{from}</UButton.Text>
          <UButton.Icon name="arrow-right" />
          <UButton.Text>{to}</UButton.Text>
        </View>

        <UButton.Text className="text-xs opacity-75">
          {item.code.split('_').slice(1).join('_')}
        </UButton.Text>
      </View>

      <UBadge
        icon="bus-front"
        label={busCount.toString()}
        variant={badgeVariant}
        color={color}
      />

      <Svg
        width={ROUTE_PATH_WIDTH}
        height={ROUTE_PATH_HEIGHT}
      >
        <Path
          d={d}
          stroke={colorPrimary}
          fill="transparent"
        />
      </Svg>
    </UButton>
  )
}

const LineRoutes = () => {
  const { query: routesQuery, routeCode } = useLineRoutes()
  const { query: busesQuery } = useLineBuses()
  const navigation = useTrueSheetNavigation()

  const scrollableRef = useRef<LegendListRef>(null)

  const busCounts = (busesQuery.data?.data ?? []).reduce<Record<string, number>>((acc, bus) => {
    acc[bus.route_code] = (acc[bus.route_code] ?? 0) + 1
    return acc
  }, {})

  const sortedRoutes = [...(routesQuery.data || [])].sort((a, b) => {
    const aBusCount = busCounts[a.code] ?? 0
    const bBusCount = busCounts[b.code] ?? 0

    if (aBusCount !== bBusCount) {
      return bBusCount - aBusCount
    }

    const ad = a.code.split('_')[2]?.slice(1)
    const bd = b.code.split('_')[2]?.slice(1)

    if (!ad && !bd) {
      return 0
    }
    if (!ad) {
      return 1
    }
    if (!bd) {
      return -1
    }

    return Number(ad) - Number(bd)
  })

  useEffect(() => {
    navigation.setOptions({ scrollableRef })
  }, [navigation])

  return (
    <LegendList
      ref={scrollableRef}
      data={sortedRoutes}
      renderItem={({ item }) => (
        <RouteItem
          isSelected={routeCode === item.code}
          item={item}
          busCount={busCounts[item.code] ?? 0}
        />
      )}
      extraData={routeCode}
      keyExtractor={(item) => item.id.toString()}
      ListHeaderComponent={
        <UBadge
          label={t('routes')}
          icon="route"
          variant="ghost"
          className="mr-auto mb-2"
        />
      }
      contentContainerClassName="px-2 pt-9"
      contentContainerStyle={{ paddingTop: 36 }}
      getFixedItemSize={() => 72}
      recycleItems
    />
  )
}

const LineRoutesScreen = () => {
  const { lineCode } = useLocalSearchParams<{ lineCode: string }>()

  return (
    <ThemeProvider value={lineCode}>
      <GroupItemContext value={lineCode}>
        <UNativeGestureHandlerRootView>
          <LineRoutes />
        </UNativeGestureHandlerRootView>
      </GroupItemContext>
    </ThemeProvider>
  )
}

export default LineRoutesScreen
