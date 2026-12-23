import { type LegendListRef } from '@legendapp/list/react-native'
import type { TrueSheet } from '@lodev09/react-native-true-sheet'
import { Link } from 'expo-router'
import { t } from 'i18next'
import { useRef } from 'react'
import { View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'

import { UButton, USheet, UText, UBadge, ULegendList } from '@/components/u'
import { useMap, useGroupItem } from '@/composables'
import { useLineRoutes, useLineNews } from '@/composables/query'
import { useFilterStore, useSettingsStore, useThemeStore, useTransitStore } from '@/stores'
import { getLatLngBounds } from '@/utils/bounds'

import { LineColorPicker } from '../LineColorPicker'

const LineCardMapButtons = () => {
  const hideMap = useSettingsStore(useShallow((state) => state.hideMap))
  const toggleLineHidden = useFilterStore(useShallow((state) => state.toggleLineHidden))

  const { code } = useGroupItem()
  const { route } = useLineRoutes()
  const { fitBounds } = useMap()

  const isLineHidden = useFilterStore(useShallow((state) => state.hiddenLines.includes(code)))

  if (hideMap) {
    return
  }

  const zoomToLine = () => {
    if (!route?.path) {
      return
    }

    const bounds = getLatLngBounds(route.path)
    if (bounds) {
      fitBounds(bounds)
    }
  }

  return (
    <>
      <UButton
        icon="zoom-in"
        variant="ghost"
        color="neutral"
        onPress={zoomToLine}
        disabled={!route?.path || route.path.length < 1}
      />

      <UButton
        icon={isLineHidden ? 'eye-closed' : 'eye'}
        onPress={() => toggleLineHidden(code)}
        variant="ghost"
        color="neutral"
      />
    </>
  )
}

const LineCardNewsButton = () => {
  const { news } = useLineNews()
  const announcementsSheet = useRef<TrueSheet>(null)
  const scrollableRef = useRef<LegendListRef>(null)

  if (news.length < 1) {
    return
  }

  return (
    <>
      <USheet
        ref={announcementsSheet}
        scrollableRef={scrollableRef}
        detents={['auto']}
      >
        <UBadge
          label={t('news')}
          icon="newspaper"
          variant="ghost"
          color="neutral"
          className="mr-auto mb-2 ml-2"
        />

        <ULegendList
          ref={scrollableRef}
          data={news}
          renderItem={({ item }) => (
            <View className="flex-col gap-2 p-2">
              <View className="flex-row items-center gap-2">
                <UBadge
                  label={item.HATKODU}
                  className="self-start"
                  variant="soft"
                />

                <UText className="text-muted font-inter-medium text-sm">
                  {item.GUNCELLEME_SAATI}
                </UText>
              </View>

              <UText>{item.MESAJ}</UText>
            </View>
          )}
          keyExtractor={(item) => `${item.HATKODU}-${item.GUNCELLEME_SAATI}-${item.MESAJ}`}
          className="flex-1"
          recycleItems
        />
      </USheet>

      <UButton
        icon="newspaper"
        onPress={() => announcementsSheet.current?.present()}
        variant="ghost"
        color="neutral"
      />
    </>
  )
}

export const LineCardMenu = () => {
  const { code } = useGroupItem()
  const { news } = useLineNews()

  const createTheme = useThemeStore(useShallow((state) => state.createTheme))
  const cardExpanded = useSettingsStore(useShallow((state) => state.cardExpanded))
  const hideMap = useSettingsStore(useShallow((state) => state.hideMap))

  const menuSheet = useRef<TrueSheet>(null)

  const presentMenu = () => {
    void menuSheet.current?.present()
  }

  return (
    <>
      {!hideMap && <LineCardMapButtons />}

      {news.length > 0 && <LineCardNewsButton />}

      <UButton
        icon="menu"
        onPress={presentMenu}
        variant="ghost"
        color="neutral"
      />

      <USheet
        ref={menuSheet}
        detents={['auto']}
        contentContainerClassName="gap-2 px-2"
      >
        <Link
          href={{
            params: {
              code,
              type: 'line',
            },
            pathname: '/(sheet)/groups',
          }}
          asChild
        >
          <UButton
            label={t('addToGroup')}
            icon="circle-plus"
            size="lg"
            block
            variant="soft"
          />
        </Link>

        <View className="flex-row gap-2">
          <UButton
            label={t('refreshColors')}
            onPress={() => createTheme(code, true)}
            icon="palette"
            size="lg"
            block
            variant="soft"
            className="grow"
          />

          <LineColorPicker />
        </View>

        <UButton
          label={t(cardExpanded ? 'shrink' : 'expand')}
          icon={cardExpanded ? 'shrink' : 'expand'}
          size="lg"
          block
          variant="soft"
          onPress={() => {
            useSettingsStore.setState((state) => {
              state.cardExpanded = !state.cardExpanded
            })
          }}
        />

        <UButton
          label={t('deleteLine')}
          icon="trash-2"
          onPress={() => useTransitStore.getState().removeItemFromGroup(code)}
          size="lg"
          block
          variant="soft"
        />
      </USheet>
    </>
  )
}
