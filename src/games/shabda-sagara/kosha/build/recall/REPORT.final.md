## Final: the current build (re-measured 2026-12-17)

The same judged-correct core probe sets as below (every word judged correct before the fix: accepted then, added, or right with no source), re-checked with the game's own `check()` at level 3 on the integrated build (`recall-accept.json` now 588 entries on 176 cards, proposals 2-4 and the key fix applied by the data engineer). A suggestion is not a point and counts as refused.

| scope | judged correct | accepted before | recall before | accepted now | recall now | now a suggestion | accepted before, refused now |
|---|---:|---:|---:|---:|---:|---:|---:|
| syn | 2739 | 2541 | 92.8 % | 2691 | 98.2 % | 2 | 1 |
| kind | 2568 | 2249 | 87.6 % | 2533 | 98.6 % | 1 | 1 |
| lore | 1696 | 1555 | 91.7 % | 1646 | 97.1 % | 1 | 0 |
| all | 7003 | 6345 | 90.6 % | 6870 | 98.1 % | 4 | 2 |

**kind:priest-or-scholar**: 54 of 84 (64 %) before, **82 of 84 (98 %) now**. अर्चकः: accepted.
Still refused there: प्राध्यापकः (refused:unknown, source on disk: no); विद्वाः (refused:ending, source on disk: yes (was a member)).
Accepted before, refused now: विद्वाः (refused:ending). This is the wrong nominative of vidvas, removed by the data engineer as the side finding asked; विद्वान् is accepted on both cards.

### Remaining refusals, worst cards first

Every judged-correct word the current build still refuses, on the cards below 100 %. "Source" says whether a source on disk supports it.

| card | recall now | refused, source on disk | refused, no source on disk |
|---|---:|---|---|
| lore:raga | 48 % (11/23) |  | आसावरी खमाजः तोडी दरबारी पूर्वी बहारः बागेश्री बिलावलः मल्हारः मारवा मालकोशः (suggest) हंसध्वनिः |
| syn:hanuman | 62 % (10/16) |  | अञ्जनासुतः अञ्जनीसुतः कपीशः केसरीनन्दनः पवनपुत्रः समीरणात्मजः |
| syn:sita | 71 % (10/14) |  | अवनिजा धरणिसुता (suggest) रामपत्नी वसुधासुता |
| syn:yudhishthira | 78 % (7/9) |  | ज्येष्ठपाण्डवः यमसुतः |
| syn:bhishma | 80 % (8/10) |  | भीष्मपितामहः शन्तनुसुतः |
| lore:weekday | 84 % (16/19) |  | बृहस्पतिवासरः भानुवासरः भौमवासरः |
| syn:spy | 86 % (6/7) |  | गुप्तचरः |
| kind:vehicle | 86 % (31/36) |  | अग्निरथः डोलिका धूमशकटम् वायुयानम् हस्तियानम् |
| syn:krishna | 86 % (19/22) |  | कन्हैया द्वारकाधीशः राधावल्लभः |
| kind:drum | 87 % (13/15) |  | तबला नगाडः |
| lore:krishna-story | 87 % (26/30) |  | नरकासुरः बकासुरः शकटासुरः सुदामा |
| syn:rama | 87 % (13/15) |  | कोदण्डपाणिः रघुकुलतिलकः |
| kind:fruit | 87 % (20/23) |  | आम्रफलम् जम्बुफलम् पनसफलम् |
| lore:kavya | 87 % (27/31) |  | प्रतिमानाटकम् विक्रमोर्वशीयम् वेणीसंहारम् स्वप्नवासवदत्तम् |
| syn:draupadi | 88 % (7/8) |  | द्रुपदसुता |
| syn:ganesha | 88 % (15/17) |  | मूषकवाहनः विघ्नहर्ता |
| lore:astra | 90 % (36/40) |  | गन्धर्वास्त्रम् गारुडास्त्रम् पर्जन्यास्त्रम् ब्रह्मशिरास्त्रम् |
| syn:actor | 90 % (9/10) |  | अभिनेत्री |
| lore:tirtha | 90 % (19/21) |  | रामेश्वरम् सोमनाथः |
| syn:ravana | 91 % (10/11) |  | राक्षसराजः |
| lore:ramayana-place | 92 % (22/24) |  | अशोकवाटिका रामेश्वरम् |
| syn:peacock | 92 % (11/12) |  | भुजगभुक् |
| kind:instrument | 92 % (36/39) |  | तबला नगाडः नादस्वरम् |
| syn:insult | 92 % (12/13) |  | अपमाननम् |
| syn:sarasvati | 92 % (12/13) |  | हंसवाहिनी |
| kind:ruler-or-officer | 93 % (38/41) |  | पट्टमहिषी प्रधानमन्त्री राजकुमारी |
| kind:wild-beast | 93 % (13/14) |  | वन्यगजः |
| syn:merchant-or-farmer | 93 % (13/14) |  | क्षेत्रजीवः (suggest) |
| syn:dawn | 93 % (14/15) |  | उषःकालः |
| lore:vanara-or-rakshasa | 93 % (57/61) |  | अक्षकुमारः अयोमुखी ऋक्षराजः लङ्किनी |
| kind:poison | 94 % (15/16) |  | सर्पविषम् |
| syn:ganga | 94 % (15/16) |  | देवापगा |
| syn:person | 94 % (15/16) |  | मनुष्यकः |
| lore:poet | 94 % (31/33) |  | अप्पय्यदीक्षितः भारतचन्द्रः |
| kind:army-term | 94 % (34/36) |  | क्रौञ्चव्यूहः गरुडव्यूहः |
| syn:path | 94 % (17/18) | व्रजः |  |
| syn:king | 95 % (36/38) |  | धरणीपतिः महीशः |
| syn:lakshmi | 95 % (19/20) |  | समुद्रतनया |
| lore:goddess | 95 % (39/41) |  | अन्नदा बगलामुखी |
| lore:purana | 95 % (21/22) |  | देवीभागवतम् |
| syn:kartikeya | 95 % (21/22) |  | मुरुगः |
| kind:ornament | 96 % (43/45) |  | कण्ठहारः नासाभरणम् |
| kind:drink | 96 % (22/23) |  | शर्बतम् |
| lore:naga | 96 % (22/23) |  | आदिशेषः |
| syn:shiva | 96 % (66/69) |  | कैलासवासी नटराजः भोलेनाथः |
| syn:cloud | 96 % (23/24) | अब्दः |  |
| kind:land | 96 % (24/25) |  | कृष्टभूमिः |
| kind:group | 96 % (27/28) |  | झुण्डः |
| kind:limb-part | 96 % (27/28) |  | पादाङ्गुली |
| kind:tool | 96 % (27/28) |  | खनित्री |
| lore:asura | 97 % (28/29) |  | बकासुरः |
| syn:wise-person | 97 % (28/29) | विद्वाः |  |
| kind:art-or-skill | 97 % (29/30) |  | रङ्गमञ्चः |
| syn:vishnu | 97 % (60/62) |  | कमलापतिः शेषशायी |
| syn:brahma | 97 % (32/33) |  | सरोजयोनिः |
| kind:flower | 97 % (33/34) |  | गुलाबः |
| lore:rakshasa | 97 % (34/35) |  | माली |
| syn:moon | 97 % (38/39) |  | उडुराजः |
| lore:ramayana-character | 98 % (80/82) |  | अक्षकुमारः श्रवणकुमारः |
| kind:priest-or-scholar | 98 % (82/84) | विद्वाः | प्राध्यापकः |
| syn:indra | 98 % (42/43) |  | ऐरावतवाहनः |
| kind:weapon | 98 % (44/45) |  | भिण्डिपालः (suggest) |
| kind:spice | 98 % (45/46) |  | दालचीनी |
| lore:mountain | 98 % (46/47) |  | कैलासपर्वतः |
| lore:nakshatra-or-rashi | 98 % (54/55) |  | शततारका |
| lore:epic-place | 98 % (56/57) |  | हस्तिनापुरी |
| kind:relative | 98 % (62/63) |  | पितृव्यपत्नी |
| syn:sun | 98 % (64/65) |  | कमलबन्धुः |
| kind:time | 99 % (81/82) |  | शताब्दी |
| lore:deity | 99 % (87/88) |  | अय्यप्पः |
| lore:mahabharata-character | 99 % (88/89) |  | बर्बरीकः |

Remaining refused: 4 with a source on disk (the two entries the verifier dropped, व्रजः on syn:path and अब्दः on syn:cloud, and the wrong form विद्वाः), 129 with none. The ones with none are modern or Hindustani words (proposal 6), the kinship kennings whose exact compound no source prints (proposal 4 as applied does not reach अञ्जनासुतः, धरणिसुता, शन्तनुसुतः, यमसुतः, द्रुपदसुता …), and three plays no source on disk names.

**Precision side-check.** Of the words judged right only in a secondary sense (`decisions.SEC`), 7 are now accepted: bhishma गङ्गासुतः, effort उत्साहः, forest-or-garden दवः, hanuman पवनतनयः, person चर्षणिः, sacrifice मेधः, war सम्परायः. Of the core probe words judged *not an answer*, 2 are now accepted: group परिषद्, ruler-or-officer सभासद्.

