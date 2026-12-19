"""Annual World Development Indicators, by economy, with no regional aggregates."""
import json
import math
from datetime import date
from zipfile import ZipFile

from .common import reference, require, rows, write

SERIES = {
    "gdpUsd": ("NY.GDP.MKTP.CD", "GDP (current US$)"),
    "population": ("SP.POP.TOTL", "Population, total"),
    "gdpPerCapitaUsd": ("NY.GDP.PCAP.CD", "GDP per capita (current US$)"),
    "growthPct": ("NY.GDP.MKTP.KD.ZG", "GDP growth (annual %)"),
    "exportsPct": ("NE.EXP.GNFS.ZS", "Exports of goods and services (% of GDP)"),
    "importsPct": ("NE.IMP.GNFS.ZS", "Imports of goods and services (% of GDP)"),
    "tradePct": ("NE.TRD.GNFS.ZS", "Trade (% of GDP)"),
    "goodsExportsUsd": ("TX.VAL.MRCH.CD.WT", "Merchandise exports (current US$)"),
    "goodsImportsUsd": ("TM.VAL.MRCH.CD.WT", "Merchandise imports (current US$)"),
}
COLUMNS = [*SERIES, "goodsExportsPct", "goodsImportsPct", "goodsTradePct", "goodsBalanceUsd"]
API = "https://api.worldbank.org/v2/"
URLS = {"country.json": API + "country?format=json&per_page=400",
        **{f"{code}.zip": API + f"en/indicator/{code}?downloadformat=csv"
           for code, _ in SERIES.values()}}


def economies(payload):
    header, records = payload
    require(header["pages"] == 1 and header["total"] == len(records), "Incomplete country API")
    regions = {}
    refs = {}
    for row in records:
        code, region = row["id"], row["region"]["id"]
        require(code not in regions and region, f"Bad country reference {code}")
        regions[code] = region
        if region != "NA":
            item = reference(code, row["name"])
            require(item["iso3"] or code in {"CHI", "XKX"}, f"Review WDI identifier {code}")
            refs[code] = {**item, "wdi": code, "region": region}
    return refs, regions


def amount(field, raw):
    if raw == "":
        return None
    value = float(raw)
    require(math.isfinite(value) and (value >= 0 or field == "growthPct"),
            f"Invalid {field} observation {raw}")
    if field == "population":
        require(value.is_integer(), "Fractional population")
        return int(value)
    return value


def derive(row):
    x, m, gdp = row["goodsExportsUsd"], row["goodsImportsUsd"], row["gdpUsd"]

    def share(value):
        return 100 * value / gdp if gdp and value is not None else None

    both = x is not None and m is not None
    return [share(x), share(m), share(x + m if both else None), x - m if both else None]


def read_series(path, field, refs, regions):
    code, label = SERIES[field]
    with ZipFile(path) as archive:
        meta, info = rows(archive, "Metadata_Indicator_")
        data = rows(archive, "API_")
        countries = rows(archive, "Metadata_Country_")
    require(meta[:4] == ["INDICATOR_CODE", "INDICATOR_NAME", "SOURCE_NOTE", "SOURCE_ORGANIZATION"]
            and info[:2] == [code, label] and info[3], f"Changed definition of {code}")
    require(data[0][:2] == ["Data Source", "World Development Indicators"]
            and data[2][0] == "Last Updated Date", f"Wrong source for {code}")
    updated = date.fromisoformat(data[2][1])
    header = data[4]
    require(header[:4] == ["Country Name", "Country Code", "Indicator Name", "Indicator Code"]
            and header[-1] == "", f"Changed header for {code}")
    years = list(map(int, header[4:-1]))
    require(years == list(range(1960, years[-1]+1)) and 2025 <= years[-1] <= updated.year,
            f"Unexpected dates in {code}")
    require(countries[0][:2] == ["Country Code", "Region"] and
            {r[0] for r in countries[1:] if r[1]} == refs.keys(), "Review country coverage")
    seen = set()
    values = {}
    for r in data[5:]:
        require(len(r) == len(header) and r[-1] == "" and r[2:4] == [label, code],
                f"Malformed row in {code}")
        key = r[1]
        require(key in regions and key not in seen, f"Unknown or duplicate {key} in {code}")
        seen.add(key)
        if key in refs:
            values[key] = [amount(field, raw) for raw in r[4:-1]]
    require(values.keys() == refs.keys(), f"Missing rows in {code}")
    return updated.isoformat(), years, values, {"code": code, "label": label, "source": info[3],
                                               "url": "https://data.worldbank.org/indicator/" + code}


def build(raw, out):
    refs, regions = economies(json.loads((raw / "country.json").read_bytes()))
    require(len(refs) >= 217, "Country coverage fell")
    series, metadata = {}, {}
    period = None
    for field, (code, _) in SERIES.items():
        updated, years, series[field], metadata[field] = read_series(
            raw / f"{code}.zip", field, refs, regions)
        require(period is None or period == (updated, years), "Mixed WDI releases")
        period = updated, years

    counts = {}
    for i, year in enumerate(years):
        annual = {}
        for key in refs:
            row = {field: series[field][key][i] for field in SERIES}
            x, m, trade = row["exportsPct"], row["importsPct"], row["tradePct"]
            if None not in (x, m, trade):
                require(math.isclose(x + m, trade, abs_tol=1e-7),
                        f"Check national accounts identity for {key} {year}")
            annual[key] = [*row.values(), *derive(row)]
        counts[str(year)] = [sum(v is not None for v in col) for col in zip(*annual.values())]
        write(out / f"wdi-{year}.json", annual)
    require(all(max(col) >= 150 for col in zip(*counts.values())), "Insufficient WDI coverage")
    return refs, {"updated": updated, "columns": COLUMNS, "series": metadata,
                  "coverage": counts, "economies": len(refs),
                  "attribution": "The World Bank: World Development Indicators: see series.source for each provider. "
                                 "Nexus filtered and reshaped observations and calculated merchandise ratios and balances.",
                  "terms": "https://www.worldbank.org/ext/en/legal/terms-conditions/datasets",
                  "license": "https://creativecommons.org/licenses/by/4.0/"}
