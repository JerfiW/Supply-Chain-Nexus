import { useId, useRef, type ReactNode } from 'react'
import './guide.css'

const ratios = [
  ['Trade compared with GDP', 'GDP measures the value created in an economy in a year. Export or import dependence compares sales abroad or purchases from abroad with GDP. Openness adds both before dividing by GDP. Check the label. The goods and services measure includes services such as tourism. Merchandise covers goods only.'],
  ['Can openness exceed 100%?', 'Yes. Imported parts may cross borders again in finished exports. Trade counts the full value each time, while GDP counts value created at home. These percentages do not measure how much GDP is at risk.'],
]
const concentration = [
  ['How concentrated is trade?', 'For imports, look at suppliers. For exports, look at destination markets. The Herfindahl–Hirschman Index (HHI) squares each partner’s fraction of trade and adds the results. Large partners count more.'],
  ['Effective partners', 'One partner alone gives an HHI of 1. Four equal partners give 0.25. Dividing 1 by HHI gives the number of equal partners that would be just as concentrated. The actual number can be much larger.'],
]
const shares = ['One sale, two shares', 'If A sells $20 of goods to B, out of $100 exported by A and $50 imported by B, that sale is 20% of A’s exports and 40% of B’s imports. Compare the same year and goods. Totals include residual trading areas.']
const years = ['Read the year beside the figure', 'BACI covers goods only in 2022–2024. Provisional means 2024 may be revised. Unavailable means there is no usable figure. A missing trade record cannot establish independence. A reported zero may reflect rounding.']

const guides = {
  map: {
    title: 'How to read the map',
    items: [
      ['Start with a question', 'Choose an indicator and year. Select an economy on the map or search by name or code, including small territories. Open its full profile to compare two economies.'],
      ['Which way does trade go?', 'Imports come in from suppliers. Exports go out to customers. For a partner share, divide the amount traded with that partner by the shaded economy’s total imports or exports.'],
      ...ratios, ...concentration, years,
    ],
  },
  profile: {
    title: 'How to compare economies',
    items: [
      ['Compare like with like', 'Choose the observation year and a second economy. Use the trend chart to check other years. A gap means the figure is missing. Trading partners shows who supplies imports and who buys exports.'],
      ['Save a briefing', 'Select Create briefing to preview the current economy and year. Choose sections, then print, save as PDF or download CSV. To include a hypothetical scenario, open the affected country profile from the lab and opt in.'],
      ...ratios, shares, ...concentration, years,
    ],
  },
  products: {
    title: 'How to investigate a product',
    items: [
      ['Choose goods and direction', 'Search for a name or a six-digit customs code in the 2022 Harmonized System (HS22). Imports show who sold these goods to your economy. Exports show who bought them.'],
      ['Strategic groups', 'A group collects related codes. Some codes cover several uses. Open Definitions to see what is included. Combining groups counts shared codes once.'],
      shares, ...concentration,
      ['Looking for another supplier?', 'The supplier list ranks recorded exporters by sales abroad. It cannot show spare capacity, willingness to sell, delivery times or whether their goods would work as substitutes.'],
      years,
    ],
  },
  tiva: {
    title: 'How is value added different from trade?',
    items: [
      ['What does an export contain?', 'Imagine an exported machine worth $100. If $30 of its value was created abroad, its foreign share is 30%. Gross trade counts the whole $100. Value added measures the contribution at each stage, such as wages and profits.'],
      ['Follow the value', 'Choose an economy and industry to see how much value came from home and abroad. Foreign final demand includes purchases for use or investment abroad, even when the value passed through another economy first.'],
      ['Industry links', 'Choose two industries to trace where value in exports originated. The origin can be several stages upstream. These estimates cannot identify individual suppliers.'],
      ['Foreign exposure', 'For 2024, compare the value created in other economies with the full value of one industry’s exports. Choose an origin to look inside it. The industry rows are already included in the total. Exposure cannot tell you how much trade would be lost.'],
    ],
  },
  lab: {
    title: 'How to test a disruption',
    items: [
      ['Set the baseline', 'Choose a historical year, product and partners. A supply restriction cuts imports from suppliers. A demand shock cuts exports to customers. Bilateral scenarios keep the two directions separate.'],
      ['Set the assumptions', 'Duration scales annual trade evenly across months, ignoring seasonality. Severity is the share of the selected flow disrupted. Recovery is the share of that disruption you assume is made up.'],
      ['Try the numbers', 'Over a year, suppose $40 of $100 in imports comes from one supplier. A 50% cut disrupts $20. Recovering 30% of $20 restores $6. The remaining $14 shortfall is 14% of all relevant imports.'],
      ['Compare assumptions', 'Pin one case, then change a setting. Check that the time periods and totals are comparable. The result measures hypothetical trade exposure. It cannot predict GDP losses or production changes.'],
      years,
    ],
  },
}

export default function Guide({ topic, children }: { topic: keyof typeof guides; children?: ReactNode }) {
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const { title, items } = guides[topic]
  return <>
    <button className="guideLink" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>{title}</button>
    <dialog ref={ref} className="guideDialog" aria-labelledby={id}>
      <div className="between">
        <h2 id={id}>{title}</h2>
        <button className="action" onClick={() => ref.current?.close()}>Close</button>
      </div>
      {children}
      {items.map(([label, text]) => <div key={label}><h3>{label}</h3><p>{text}</p></div>)}
    </dialog>
  </>
}
