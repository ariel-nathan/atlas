# Lead review of ATLAS-0005

[Pull request #57](https://github.com/ariel-nathan/atlas/pull/57) at `876ca6895ca1209b5ae8ae7d9b16f512a54b7753`

Main-thread lead. The author agent and reviewer use the same private project account.

## Evidence

The [Armenian monastery account](https://enjoyjerusalem.org/explore/paths-and-trails/stops/st-jacob-armenian-cathedral-armenian-monastery) records three aisles and a church of about 24 by 17.5 m. The mapped complex includes its enclosing court and attached buildings. I checked the citadel and layers of occupation against the [Tower of David Museum](https://www.tod.org.il/about/) and the modern entrance against [the renovation architects’ project record](https://www.kimmel.co.il/project/tower-david-museum). These establish why both the historic masonry and a modern access building occur in this dated view.

## Code

I checked the cathedral group relative to the public street, the crown and belfry, the entrance arch and markers of the closed court. The citadel’s northeast tower and southwest minaret, new entrance and walled garden occupy distinct parts of the model. I inspected both stops and the neighbouring Jaffa Gate and compared the earlier western courts in WebGPU. The submitted code and the integration adjustment to the observations field were checked. The integrated tests for access, deterministic geometry, clearance and all 616 checks passed.

## Limitations

The larger bounds of the cathedral model describe a compound. The internal disposition of private premises, finish of the decorative panels, rebuilt cap, railing heights and minor museum roof details are interpretations. Public access must not be inferred from the model.

## Decision

VERIFIED

Accept the two December 2026 complexes and preserve the separation of the approach from the Jaffa Gate geometry.
