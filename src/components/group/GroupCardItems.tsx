import { Dimensions } from 'react-native'

import { LineCard } from '@/components/line/card/LineCard'
import { StopCard } from '@/components/stop/card/StopCard'
import { useLineGroup, useMapPadding } from '@/composables'
import { GroupItemContext } from '@/composables/useGroupItem'
import type { GroupItem, GroupItemType } from '@/stores/groups'

import { CarouselCardHeightProvider } from '../provider/CarouselCardHeightProvider'
import { ThemeProvider } from '../provider/ThemeProvider'
import { UCarousel } from '../u'
import type { RenderItem as CarouselRenderItem } from '../u/carousel/UCarousel'

interface GroupCardItemsProps {
  filter?: GroupItemType
  drawDistance?: number
  shouldGrow?: boolean
}

const EMPTY_ITEMS: GroupItem[] = []

const keyExtractor = (item: GroupItem) => item.code

const renderItem: CarouselRenderItem<GroupItem> = ({ item }, onLayout) => {
  if (item.type === 'stop') {
    return (
      <GroupItemContext value={item.code}>
        <StopCard onLayout={onLayout} />
      </GroupItemContext>
    )
  }

  return (
    <GroupItemContext value={item.code}>
      <ThemeProvider>
        <LineCard onLayout={onLayout} />
      </ThemeProvider>
    </GroupItemContext>
  )
}

export const GroupCardItems = ({ filter, drawDistance, shouldGrow }: GroupCardItemsProps) => {
  const { group } = useLineGroup()
  const { onLayout } = useMapPadding('overlayGroupItems', 'bottom')

  const items =
    (filter ? group?.items.filter((item) => item.type === filter) : group?.items) ?? EMPTY_ITEMS

  if (items.length < 1) {
    return
  }

  const cardWidthModifier = items.length > 1 ? 0.94 : 1
  const cardWidth = Dimensions.get('window').width * cardWidthModifier - 16

  const growClass = shouldGrow ? 'flex-1' : undefined

  return (
    <CarouselCardHeightProvider>
      <UCarousel
        onLayout={onLayout}
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getFixedItemSize={() => cardWidth}
        ui={{
          container: growClass,
          viewport: growClass,
        }}
        initialRenderCount={2}
        drawDistance={drawDistance ?? 1}
        enabled={items.length > 1}
      />
    </CarouselCardHeightProvider>
  )
}
