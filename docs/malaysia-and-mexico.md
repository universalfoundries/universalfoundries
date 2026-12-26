# Malaysia or Mexico, Up Close

> **Status: Draft for critique (25 December 2026).** Web research and rough costs from [`models/north_america_sites.py`](../models/north_america_sites.py), done by AI. We have contacted nobody, and no local expert, trade lawyer or fab engineer has checked it. We checked the points marked ✓ in the official text ourselves.

**The question:** Malaysia and Mexico both look cheaper than [Pocatello, Idaho](pocatello-site.md). Could we really build our [85-tool fab](used-tool-fab.md) in either one, and where?

## What we found

1. **Malaysia is the stronger place for a fab.** It has several working 200 mm fabs, so it has the repair people, suppliers and services we need.
2. **Mexico is the stronger place for easy rules, but it lacks people.** Used tools enter free of duty, and AI servers need no US license. But no 200 mm fab runs there.
3. **We found no empty 200 mm cleanroom ready for us in either.** One large plant in Malaysia is looking for someone to share or buy it.
4. **They cost about the same.** Each is about $415M to $1.1B over ten years with AI, for a new building. Local pay hardly changes that.
5. **One Malaysian rule could stop us.** It limits some used equipment to five years old, and our tools are 20 or more. We cannot tell if it covers fab tools.
6. **Neither beats Pocatello yet.** Pocatello costs about $35–75M more over ten years, but it has a building.

## Side by side

| | Malaysia | Mexico |
|---|---|---|
| **Working wafer fabs** | At least five companies, including 200 mm at [SilTerra](https://theedgemalaysia.com/node/826590), [X-FAB](https://smttoday.com/2025/09/16/x-fab-opens-new-cleanroom-at-its-malaysian-site/) and [Infineon](https://www.infineon.com/assets/row/public/documents/corporate/media-book-kulim-3.pdf) | None yet. [QSM](https://expansion.mx/carrera/2026/12/11/alejandro-franco-qsm-semiconductores-mexico) ✓ is moving a small California plant to Querétaro |
| **Importing 20-year-old tools** | **Unclear** (see below) | No duty on chipmaking tools ([tariff law](https://www.diputados.gob.mx/LeyesBiblio/pdf/LIGIE_2022.pdf) ✓). The [permit list](https://www.snice.gob.mx/~oracle/SNICE_DOCS/ACUERDO-REGLAS-SE-02ABRIL2026-BIBLIOTECA_20260520-20260520.pdf) does not name them |
| **Buying advanced AI servers** | US license, [except for buyers with a US headquarters or US parent](https://www.govinfo.gov/content/pkg/FR-2026-11-19/html/2026-23529.htm) ✓. It does not mention nonprofits | Not named in that rule |
| **US tariff on our chips today** | None that we found | None that we found |
| **What could change that** | A [new tariff of up to 18%, or 25% if talks fail](https://www.govinfo.gov/content/pkg/FR-2026-12-03/pdf/2026-24542.pdf). Chips and chipmaking tools are on its exemption list ✓ | The US [ruled against Mexico's factory policies](https://ustr.gov/about/policy-offices/press-office/press-releases/2026/december/ustr-makes-determinations-section-301-investigation-mexico-relating-structural-excess-capacity-and) ✓ in December. No tariff is set |
| **Power, all in** | About 11.5 US cents a kWh | About 10 to 12, or 8 in Baja California, where the grid is weak |
| **Pay with benefits** | About $9,000–26,000 for local staff | About $13,500–32,000 |
| **Owning a fab** | [100% foreign ownership allowed](https://mida.gov.my/setting-up-content/equity-policy-protect-foreign-investment) | A foreign nonprofit can own a Mexican company |
| **Main local worries** | Water in Penang and Kulim, and rivals for technicians | Slow power connections, water in the north, and crime |

Pay figures come from public job sites, not from fabs, so they are weak. We use $25,000–40,000 a person for Malaysia and $25,000–45,000 for Mexico, because we need senior people.

## What it might cost

$M, for 85 tools, with [61 to 91 staff](fab-staffing.md#with-ai). "Ten years" adds the cost to open and ten years of running, at a 5% discount rate:

| | To open | Each year | Ten years |
|---|---:|---:|---:|
| New building in Malaysia | 250–779 | 21–43 | 415–1,112 |
| New building in Mexico | 250–780 | 21–44 | 415–1,117 |
| *Existing cleanroom in Malaysia, if one appears* | 177–574 | 21–43 | 342–908 |
| *Existing cleanroom in Mexico, if one appears* | 177–575 | 21–44 | 342–912 |
| **Pocatello, existing cleanroom** | 206–678 | 37–61 | 490–1,151 |

- **A cleanroom is worth far more than cheap labor.** An existing one saves about $70–200M. Halving local pay would save about $1–2M a year.
- **Buildings, tools and permits cost the same everywhere here.** That is a guess.
- **Training is not included.** It would cost more in Mexico.

## Malaysia: where exactly

1. **Kulim 2, a shared corner.** This is a new 200 mm LED plant in Kulim that ams OSRAM no longer fully needs.
   - In November its finance chief said they want "[either to share it or to sell it](https://stockanalysis.com/quote/swx/AMS/transcripts/778968-q3-2026-fixed-income/)". Nothing is ready to sign, and he hopes to finish in 2027.
   - Pension funds [own the building](https://www.digitalnewsasia.com/business/after-losing-major-customer-osram-scales-back-micro-led-dream-sell-plant-malaysia-owned-pnb). The lease is a [€457 million liability](https://inside.lighting/news/26-11/samsung-pays-60-premium-ams-osram-stake), so the whole plant is far beyond us.
   - Samsung has reserved some of its capacity. Nobody has said the building could be divided.
2. **MIMOS, for early experiments.** This government lab in Kuala Lumpur has [most of a 200 mm tool set](https://www.mimos.my/wafer-fabrication-prototyping/) and [takes outside users](https://www.mimos.my/services/shared-facilities/). It also [put some fab equipment up for disposal](https://www.mimos.my/mf-cb1-s-2026-d-disposal-of-wafer-fab-assets-4-based-on-as-is-where-is-basis-for-mimos-berhad/) ✓ in April 2026. We found no rules on who owns processes developed there.
3. **Kulim Hi-Tech Park, a new or converted building.** It has [four wafer fabs and its own power provider](https://www.khtp.com.my/wp-content/uploads/2026/09/KHTP-Company-Profile-July-2026.pdf). Its next phase has no completion date.

**A good technical partner:** Universiti Sains Malaysia, whose chip design center [runs designs at SilTerra](https://www.silterra.com/news/announcements/silterra-signs-collaboration-agreement-ca-with-universiti-sains-malaysia-usm-through-the-center-of-excellence-for-microelectronics-design-collaboration-cedec/) on 180 nm.

### The five-year rule

Malaysia's environment department [says](https://www.doe.gov.my/wp-content/uploads/2021/09/1.-Guidelines-for-the-Transboundary-Movement-of-Used-Electrical-and-Electronic-in-Malaysia.pdf) ✓ that imported used electrical and electronic equipment must be five years old or less.

- **It may not cover us.** Its definitions of reuse, repair and refurbishment speak only of "computing equipment".
- **But it does not exclude us.** The policy itself says "equipment", with no list and no exception for factory machines.
- **The trade ministry also has a five-year limit,** for heavy machinery. A [freight company](https://dnelogistics.com.my/importing-used-machinery-malaysia.html) says it covers cranes and vehicles, and most other machines need no approval.
- **There may be a route.** MIMOS has [asked for bids on a refurbished wafer bonder](https://www.mimos.my/mf-cb1-trd-2025-provision-of-supply-delivery-installation-testing-commissioning-and-acceptance-of-one-1-unit-of-refurbished-wafer-bonding-system-for-mimos-berhad/).

**We need a written answer before spending anything in Malaysia.**

## Mexico: where exactly

1. **Puebla, as a research partner.** The national lab INAOE has a [small 6-inch line, mostly donated by Motorola](https://www-elec.inaoep.mx/~jmolina/2010_Laboratorio%20Nacional%20de%20Nanoelectronica.pdf). That description is from 2010. It also hosts the government's [new chip test lab](https://inaoe.gob.mx/noticias/?anio=2026&noticia=1494).
2. **Querétaro, for users and neighbors.** The research center CIDESI helps run [shared wafers of student designs, made in Mexico](https://microfabmx.com/en-cidesi-impulsamos-la-segunda-edicion-del-proyecto-oblea-multiproyecto/). QSM's plant will be nearby. It has slipped to the first half of 2027.
3. **Infineon's Tijuana plant, if it is sold.** Infineon is [moving production out over the next few years](https://evertiq.com/design/2026-06-08-infineon-to-transfer-backend-production-out-of-tijuana-over-coming-years). The plant packages and tests chips and never made wafers. Tijuana gets [about 90% of its water](https://zetatijuana.com/2026/11/tijuana-cuando-el-agua-se-convierte-en-presion-diplomatica/) from the shrinking Colorado River.

**The government's own fab is still an idea.** Its chip program, [Kutsari](https://kutsari.innovabienestar.mx/), trains designers. We found no fab budget, site, wafer size or technology.

**Chips made there should count as Mexican** under the US trade deal, because the rule asks for [no change of tariff class](https://ustr.gov/sites/default/files/files/agreements/FTA/USMCA/Text/04-Rules-of-Origin.pdf) ✓. That is our reading. Only US customs can confirm it. The US [declined to extend the deal](https://ustr.gov/about/policy-offices/press-office/press-releases/2026/july/ambassador-greer-issues-statement-usmca-joint-review) in July 2026, but it stays in force.

**Two smaller costs:** import sales tax is 16%, which can be credited with the right certificate. The working week also falls from 48 hours to [40 by 2030](https://www.diputados.gob.mx/LeyesBiblio/legis/reflxvi/096_LFT_01may26.doc), so round-the-clock shifts will need about 20% more people.

## What we suggest

1. **Keep Pocatello first, and Malaysia as the backup.** Mexico is a partner, not a first site.
2. **Get two answers from Malaysia first.** May we import 20-year-old fab tools to use ourselves? Would Kulim 2 or anyone else rent us 40,000 square feet and let us publish our process? A no to the first ends the case.
3. **Offer [UF180](https://github.com/universalfoundries/uf180), our open design kit, to partners later.** The university in Penang and the shared-wafer program in Mexico look like the best fits.
4. **Use a normal company owned by the nonprofit** in either country. Selling chips could cost a charity its tax status in Mexico, and Malaysia's nonprofit form is slow to approve.

## Limits

- **"None found" is not proof.** Spare fabs are often sold privately.
- **Not settled:** Malaysia's limits on toxic gases, real pay inside fabs, water prices in Kulim, and power connection times in Mexico.
- **Some sites refused our tools,** including the US State Department and Malaysia's trade ministry. We did not work around them.
- **Trade rules change quickly.** Two of the US actions here are less than a month old.

See also [Idaho, Southeast Asia or India](where-to-build.md) and [Canada and Mexico](north-america-sites.md).

## Run it

```bash
python3 models/north_america_sites.py
```
