import { defineContentScript } from 'wxt/utils/define-content-script'

import {
  CARRIER_REGEXP,
  EXTERNAL_LINK_ICON_SVG,
  TRACKING_ID_REGEXP,
  TRACKING_SELECTORS,
} from '@/constants'
import { getTrackingUrl } from '@/utils/getTrackingUrl'

export default defineContentScript({
  matches: [
    'https://www.amazon.co.jp/gp/your-account/ship-track?*',
    'https://www.amazon.co.jp/progress-tracker/package?*',
  ],
  runAt: 'document_end',
  main,
})

export function main() {
  for (const selector of TRACKING_SELECTORS) {
    // 配送業者
    const carrierElem = document.querySelector(selector.carrier)
    const carrier = carrierElem?.textContent.match(CARRIER_REGEXP)?.[0]
    if (!carrier) continue

    // 追跡番号
    const trackingIdElem = document.querySelector(selector.trackingId)
    const trackingId =
      trackingIdElem?.textContent.match(TRACKING_ID_REGEXP)?.[0]
    if (!trackingId) continue

    // 追跡ページのURL
    const trackingUrl = getTrackingUrl(carrier, trackingId)
    if (!trackingUrl) continue

    // 追跡ページのリンク
    const anchor = document.createElement('a')
    anchor.style.display = 'inline-flex'
    anchor.style.alignItems = 'center'
    anchor.style.gap = '0.25em'
    anchor.target = '_blank'
    anchor.rel = 'noreferrer'
    anchor.href = trackingUrl
    anchor.textContent = trackingId
    anchor.insertAdjacentHTML('beforeend', EXTERNAL_LINK_ICON_SVG)

    // トラッキングIDをリンクに置き換える
    trackingIdElem.textContent = trackingIdElem.textContent.replace(
      TRACKING_ID_REGEXP,
      ''
    )
    trackingIdElem.appendChild(anchor)
  }
}
