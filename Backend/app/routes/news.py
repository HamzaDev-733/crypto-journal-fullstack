"""News feed route.

Matches FrontEnd/src/services/NewsService.js:
    GET /api/news -> { news: [{ title, source, url }] }

We try CoinGecko's public "status_updates" endpoint (no key required)
for real crypto headlines, and fall back to a curated static list if the
network call fails so the Dashboard never renders empty.
"""
import logging
from flask import Blueprint, jsonify
import requests

bp = Blueprint("news", __name__, url_prefix="/api/news")

log = logging.getLogger(__name__)

FALLBACK_NEWS = [
    {
        "title": "Bitcoin holds range as spot ETF flows steady",
        "source": "Crypto Journal",
        "url": "https://www.coindesk.com/",
    },
    {
        "title": "Ethereum developers finalize next network upgrade",
        "source": "Crypto Journal",
        "url": "https://ethereum.org/en/",
    },
    {
        "title": "Stablecoin supply keeps climbing across major chains",
        "source": "Crypto Journal",
        "url": "https://www.theblock.co/",
    },
    {
        "title": "Regulatory watch: what to expect this quarter",
        "source": "Crypto Journal",
        "url": "https://www.reuters.com/markets/cryptocurrency/",
    },
    {
        "title": "On-chain: exchange balances trend lower",
        "source": "Crypto Journal",
        "url": "https://www.glassnode.com/",
    },
]


def _fetch_live_news():
    """Try CoinGecko for a lightweight, keyless headline feed."""
    try:
        resp = requests.get(
            "https://api.coingecko.com/api/v3/news",
            timeout=4,
            headers={"Accept": "application/json"},
        )
        if resp.status_code != 200:
            return None
        data = resp.json()
        items = data.get("data") or []
        out = []
        for item in items[:10]:
            attrs = item.get("attributes") or {}
            title = attrs.get("title")
            url = attrs.get("url") or "#"
            source = "CoinGecko"
            if title:
                out.append({"title": title, "source": source, "url": url})
        return out or None
    except Exception as exc:  # pragma: no cover — best-effort only
        log.info("News upstream failed: %s", exc)
        return None


@bp.get("")
def get_news():
    live = _fetch_live_news()
    return jsonify({"news": live or FALLBACK_NEWS}), 200
