import { Link } from 'expo-router'
import Animated from 'react-native-reanimated'
import { useShallow } from 'zustand/react/shallow'

import { UBadge, UButton } from '@/components/u'
import { useGroupItem } from '@/composables'
import { useLineBuses, useLineRoutes } from '@/composables/query'
import { LayoutAnimationTransition } from '@/constants/animation'
import { useTransitStore } from '@/stores'

export const LineCardBottom = () => {
  const changeRouteDirection = useTransitStore(useShallow((state) => state.changeRouteDirection))

  const { code } = useGroupItem()
  const { query: routesQuery, route, routeCode, otherDirectionRoute } = useLineRoutes()
  const { buses } = useLineBuses()

  return (
    <Animated.View
      layout={LayoutAnimationTransition}
      className="flex-row items-center gap-2 p-2"
    >
      <UBadge
        icon="bus-front"
        label={buses.length.toString()}
        variant="soft"
      />

      <UButton
        icon="repeat"
        variant="soft"
        disabled={otherDirectionRoute === undefined}
        onPress={() => {
          changeRouteDirection(code)
        }}
      />

      <Link
        href={{ params: { lineCode: code }, pathname: '/(sheet)/line/[lineCode]/routes' }}
        asChild
        disabled={routesQuery.isError}
      >
        <UButton
          label={route?.name || routeCode}
          variant="soft"
          icon="route"
          disabled={routesQuery.isError}
          block
          className="shrink grow"
          loading={routesQuery.isFetching}
        />
      </Link>
    </Animated.View>
  )
}
