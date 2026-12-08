'use client'

import type { ImageHandleProps } from '~/types/props.ts'
import useSWRInfinite from 'swr/infinite'
import { useSwrHydrated } from '~/hooks/use-swr-hydrated.ts'
import { useTranslations } from 'next-intl'
import type { GalleryDisplayConfig, ImageType } from '~/types'
import GalleryImage from '~/components/gallery/simple/gallery-image.tsx'
import VirtualMasonry from '~/components/gallery/virtual-masonry.tsx'
import InfiniteScroll from '~/components/ui/origin/infinite-scroll.tsx'
import { useMemo } from 'react'
import useSWR from 'swr'

export default function SimpleGallery(props: Readonly<ImageHandleProps>) {
  const { data: pageTotal } = useSWR(
    [`pageTotal-${props.args}-${props.album}`],
    () => props.totalHandle(props.album),
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
      revalidateOnReconnect: false,
      keepPreviousData: true,
    }
  )
  // Use SWR Infinite for paginated data.
  const { data, isValidating, size, setSize } = useSWRInfinite(
    (index) => {
      return [`client-${props.args}-${index}-${props.album}`, index]
    },
    ([, index]) => {
      return props.handle(index + 1, props.album)
    },
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
      revalidateOnReconnect: false,
      keepPreviousData: true,
    }
  )
  const emptyConfig: GalleryDisplayConfig = {
    customIndexDownloadEnable: false,
    customIndexOriginEnable: false,
  }
  const { data: configData } = useSwrHydrated<GalleryDisplayConfig>({
    handle: props.configHandle ?? (async () => emptyConfig),
    args: 'system-config',
  })
  // Memoize dataList to avoid unnecessary recalculations
  const dataList = useMemo(() => data?.flat() ?? [], [data])
  const customIndexOriginEnable = useMemo(
    () => configData?.customIndexOriginEnable === true,
    [configData]
  )
  // Prefer the live config, but fall back to the server-passed base on the first
  // render (before the config SWR resolves) so the feed serves AVIF immediately
  // instead of double-loading preview thumbnails.
  const variantBaseUrl = configData?.variantBaseUrl ?? props.variantBaseUrl ?? ''
  // masonic render adapter (single column vertical feed). Memoized on the
  // config flags so masonic keeps a stable render-component identity.
  const SimpleRender = useMemo(() => {
    return function SimpleRender({ index, data }: { index: number, data: ImageType, width: number }) {
      // Single-column feed: only the first image is above the fold, so eager-load
      // the first two to cover the LCP element without wasting bandwidth.
      return <GalleryImage photo={data} customIndexOriginEnable={customIndexOriginEnable} variantBaseUrl={variantBaseUrl} priority={index < 2} />
    }
  }, [customIndexOriginEnable, variantBaseUrl])
  const t = useTranslations()

  return (
    <>
      <InfiniteScroll
        className="w-full max-w-3xl mx-auto px-4"
        hasMore={size < (pageTotal ?? 0)}
        isLoading={isValidating}
        next={() => setSize(size + 1)}
      >
        {dataList.length > 0 && (
          <VirtualMasonry
            items={dataList}
            render={SimpleRender}
            columnCount={1}
            columnGutter={40}
            overscanBy={5}
          />
        )}
        {dataList.length === 0 && !isValidating && (
          <div className="flex items-center justify-center my-4">
            {t('Tips.noImg')}
          </div>
        )}
      </InfiniteScroll>
    </>
  )
}
