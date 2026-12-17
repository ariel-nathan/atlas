# CORE-WORLDTEST · Who owns an editing cell in December 2026?

The first case is the meeting of two editing cells in Jerusalem’s Old City. A single market name can refer to a lane, a building or a group of shops. Two authors can describe the same ground in different languages. Their descriptions alone cannot settle which author should edit it. The tests compare coordinates, dates and accepted revisions.

## Reading the place

- **March 1936.** The Survey of Palestine’s [Old City name sheets](https://upload.wikimedia.org/wikipedia/commons/9/92/Old_City_of_Jerusalem_Name_List_1936.pdf#page=2) locate the Holy Sepulchre, Christian Street, Khan ez Zeit and the spice market under index numbers 34, 137, 138 and 141. These distinct entries give the test its western church lanes and adjacent market theme. The [National Library of Israel catalogue](https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI) dates the related Old City plan to 1936 with a 1945 revision. A revised edition and a working index need separate dates. Neither determines a modern cell edge.
- **Local names and uses.** WAFA’s [Arabic market inventory](https://info.wafa.ps/Pages/Details/30094), under سوق حارة النصارى and سوق باب خان الزيت, describes candle shops near the church and a range of goods along the market. The [Hebrew guide to הרובע הנוצרי](https://www.haatika.co.il/category/הרובע-הנוצרי), opening paragraphs and רחוב הנוצרים listing, also places commerce around the church. Both pages lack a clear observation date. Using “market” as an exclusive neighborhood label would conflate adjacent work.
- **25 January 2026.** [Al Jazeera’s Arabic account of سوق خان الزيت](https://www.aljazeera.net/video/2026/1/25/القدس-العطارين-سوق-الزيت-خان), final three paragraphs of the accompanying text, contrasts oil and soap trades with food stalls and other shops. This supports testing different names and functions for one area. It cannot establish the mix of traders or street activity in December.

## Controls and limits

The lead’s December assignments [ATLAS-0002](https://github.com/ariel-nathan/atlas/issues/3) and [ATLAS-0003](https://github.com/ariel-nathan/atlas/issues/4) supply the following WGS 84 editing rectangles. The columns are degrees. West and south are included, east and north excluded. The fixtures use fictitious owners and issue IDs.

| Working label | West | South | East | North |
| --- | ---: | ---: | ---: | ---: |
| Church lanes | 35.22755 | 31.77705 | 35.23065 | 31.78085 |
| Old City markets | 35.23065 | 31.77705 | 35.23480 | 31.78085 |

A point at 35.23065° E inside this latitude band belongs to the eastern cell. A footprint that overlaps both interiors requires coordination. The project [assigns a landmark by its anchor](../review/jerusalem.md), so a projecting roof can still cross this line. The rectangles carry no historical, social or political boundary claim. No map pixels, traced geometry, personal records or external datasets enter the fixtures.

The project’s December interval runs from 1 December 2026 through 31 December, ending just before 1 January 2027. Splitting it at 15 December is a test of Gregorian date indexing. It marks no change in the neighborhood. The tests model author coordination only. They make no observations of weather, people, transport or live opening hours.

## Git evidence and design

Consulted 16 December 2026. The [project procedure](../review/process.md) gives the lead responsibility for publication and evidence review. The following distinctions determine the offline cases.

| Source and locator | Consequence for the test |
| --- | --- |
| [Git update-ref](https://git-scm.com/docs/git-update-ref#_description), three-argument form | A caller can condition a ref change on the previous object ID in that repository. Separate clones can each satisfy that condition. |
| [Git clone](https://git-scm.com/docs/git-clone), `--no-local`, and [Git environment](https://git-scm.com/docs/git), `GIT_ALLOW_PROTOCOL` | Use ordinary Git transport to a bare repository on disk with only the file protocol allowed. Avoid hardlinked clones and inherited repository selection. |
| [Git push](https://git-scm.com/docs/git-push#_push_rules), branch rules and fast-forwards | Independent sibling commits cannot both advance one branch by ordinary pushes. An author’s branch can advance independently of the ledger. |
| [Git fetch](https://git-scm.com/docs/git-fetch#_configured_remote_tracking_branches), tracking branches and `--atomic` | A typical fetch updates remote-tracking refs. The tool reads local heads. Explicit refspecs can refresh those heads together in a dedicated clone. |
| [Git ls-remote](https://git-scm.com/docs/git-ls-remote), `--exit-code` and Output, [GitHub PR fields](https://cli.github.com/manual/gh_pr_view) and [merge options](https://cli.github.com/manual/gh_pr_merge), `--match-head-commit` | Compare the advertised refs and PR head with the review, then condition any separately authorized integration on the reviewed head. A remote listing is a snapshot. |

The [recovery procedure](../review/hosted-claims.md) distinguishes checks that Git can enforce from decisions for the lead. This infrastructure issue reserves no geographic coverage.
