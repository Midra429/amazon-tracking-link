// ==UserScript==
// @name Amazon Tracking Link
// @namespace https://midra.me/
// @version 1.0.5
// @description Amazon.co.jpの配送状況のトラッキングIDを配送業者の追跡ページのリンクにする拡張機能
// @homepage https://github.com/Midra429/amazon-tracking-link
// @author Midra <me@midra.me> (https://github.com/Midra429)
// @license MIT
// @match https://www.amazon.co.jp/gp/your-account/ship-track?*
// @match https://www.amazon.co.jp/progress-tracker/package?*
// @icon https://www.amazon.co.jp/favicon.ico
// @run-at document-end
// @noframes
// @updateURL https://raw.githubusercontent.com/Midra429/amazon-tracking-link/refs/heads/main/dist/amazon-tracking-link.user.js
// @downloadURL https://raw.githubusercontent.com/Midra429/amazon-tracking-link/refs/heads/main/dist/amazon-tracking-link.user.js
// ==/UserScript==
"use strict";
(function() {
	// src/constants.ts
	const CARRIER_REGEXP = /(?<=\s)[^\s]+(?=\n|$)/;
	const TRACKING_ID_REGEXP = /(?<=\s)\d+(?=\n|$)/;
	const TRACKING_URLS = {
		YAMATO: "https://member.kms.kuronekoyamato.co.jp/parcel/detail?pno=",
		SAGAWA: "https://k2k.sagawa-exp.co.jp/p/web/okurijosearch.do?okurijoNo=",
		JAPANPOST: "https://trackings.post.japanpost.jp/services/srv/search/direct?locale=ja&reqCodeNo1=",
		PLUS_CS: "https://www.plus-cs.co.jp/kagu/?jt_cd01=",
		DHL: "https://www.dhl.com/jp-ja/home/tracking.html?submit=1&tracking-id="
	};
	const TRACKING_SELECTORS = [
		{
			carrier: ".delivery-card h3",
			trackingId: ".delivery-card .pt-delivery-card-trackingId"
		},
		{
			carrier: "#carrierRelatedInfo-container h1",
			trackingId: "#carrierRelatedInfo-container .carrierRelatedInfo-trackingId-text"
		},
		{
			carrier: ".tracking-event-carrier-header h2",
			trackingId: ".tracking-event-trackingId-text h4"
		}
	];
	const EXTERNAL_LINK_ICON_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1em\" height=\"1em\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/></svg>";
	// src/utils/getTrackingUrl.ts
	function getTrackingUrl(carrier, trackingId) {
		let baseUrl;
		if (carrier.includes("ヤマト運輸") || carrier.includes("アートセッティングデリバリー")) baseUrl = TRACKING_URLS.YAMATO;
		else if (carrier.includes("佐川急便") || carrier.includes("SGムービング")) baseUrl = TRACKING_URLS.SAGAWA;
		else if (carrier.includes("日本郵便")) baseUrl = TRACKING_URLS.JAPANPOST;
		else if (carrier.includes("プラスカーゴサービス")) baseUrl = TRACKING_URLS.PLUS_CS;
		else if (carrier.includes("DHL")) baseUrl = TRACKING_URLS.DHL;
		if (!baseUrl) return null;
		return baseUrl + trackingId;
	}
	function main() {
		for (const selector of TRACKING_SELECTORS) {
			const carrier = document.querySelector(selector.carrier)?.textContent.match(CARRIER_REGEXP)?.[0];
			if (!carrier) continue;
			const trackingIdElem = document.querySelector(selector.trackingId);
			const trackingId = trackingIdElem?.textContent.match(TRACKING_ID_REGEXP)?.[0];
			if (!trackingId) continue;
			const trackingUrl = getTrackingUrl(carrier, trackingId);
			if (!trackingUrl) continue;
			const anchor = document.createElement("a");
			anchor.style.display = "inline-flex";
			anchor.style.alignItems = "center";
			anchor.style.gap = "0.25em";
			anchor.target = "_blank";
			anchor.rel = "noreferrer";
			anchor.href = trackingUrl;
			anchor.textContent = trackingId;
			anchor.insertAdjacentHTML("beforeend", EXTERNAL_LINK_ICON_SVG);
			trackingIdElem.textContent = trackingIdElem.textContent.replace(TRACKING_ID_REGEXP, "");
			trackingIdElem.appendChild(anchor);
		}
	}
	// src/userscript.ts
	main();
})();
