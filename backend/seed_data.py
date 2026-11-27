CAT_CODES = {
    "OH": "Overhauling",
    "GR": "Greasing / Lube",
    "BC": "Bearing / Chock",
    "PHE": "PHE / Flushing",
    "PH": "Pump / Hydraulic",
    "CS": "Cylinder / Seal",
    "FB": "Fan / Blower / Belt",
    "CR": "Crane / Brake / Rope",
}

SEED_TEXT = """113|07.11.2026|Caster|Melting furnace 4|PH|HPU Tank no 1 inlet isolation valve replaced|
112|07.11.2026|Caster|Caster 3|PH|Auxiliary pump 1 replaced leakage observed|
111|05.11.2026|Caster|Caster 4|OH|Roll change car chain cleaned and installed|
110|04.11.2026|Caster|Caster 2|GR|High temp greasing winder|
109|02.11.2026|CRM|CRM|OH|Centrifuge cleaning|
108|02.11.2026|Pump House|Caster 1|PHE|Water line flushing|
107|02.11.2026|Annealing Furnace|AFC 03|FB|Zone 04 fan replaced|
106|31.10.2026|Pump House|Fire Line|OH|Titanic fire line pipeline replaced|Total 46 MTRS pipe replaced
105|30.10.26|Caster|Caster 4|GR|Caster 04 high temperature greasing of winder and all filter cleaning|
104|29.10.26|Caster|Caster 4|PHE|Line 04 Caster heat exchanger cleaning|
103|29.10.26|Pump House|Caster 4|PHE|Line 04 PHE Cleaning done and new sheet installed|Cleaned and 10 new sheet installed
102|29.10.26|Caster|Caster 4|GR|Line 04 Gear coupling checking|Drive gear coupling teeth ok, new grease applied
101|27.10.26|Caster|Caster 2|PH|Line 02 graphite air reguator replaced|2 nos bottom air regulator replaced due to leakage
100|24.10.26|Caster|Caster 1|PHE|Line 01 heat exchanger Pipeline modified|
99|23.10.26|Caster||PH|ELC Shifted to Line 01 f/c hpp and Caster 3 HPP|
98|23.10.26|Caster|Caster 1|GR|Line 01 Roll tilt lock pin greasing|
97|23.10.26|Caster|Pump House|PHE|Line 01 PHE cleaning and 11 extra sheet installation|one end sheet plus rest high theta sheet installed
96|22.10.26|Caster|Caster 1|PHE|Caster 01 HPP Heat Exchanger cleaning|
95|21.10.26|Caster|Caster 1|GR|Caster 1 high temp greasing|
94|16.10.26|Caster|Caster 2 and 4|GR|Caster 2 and 4 high temp greasing|
93|15.10.26|Annealing Furnace|AFC 02|BC|Chemical flushing of door, damper and greasing of plummer block|
92|15.10.26|Caster|Pump house|PHE|Line 03 PHE Cleaning|
91|14.10.26|Caster||BC|Chock Overhauling B11|T4 good bearing fitted in B11, B11 bearing fitted in T4
90|12.10.26|Caster|MFC 01|PHE|Cleaning of Mfc 01 Hfc 01 chain|
89|12.10.26|Annealing Furnace|AFC 01|FB|Recirculation fan replacement|Zone 01
88|10.10.26|CRM|CRM|OH|Backup roll change|
87|06.10.26|Annealing Furnace|AFC 03|PHE|Chemical flushing of door damper|
86|06.10.26|Annealing Furnace|AFC 03|FB|Annealing Furnace Rcirculation fan replacement|Zone 03 fan replaced with old non overhauled fan
85|01.10.26|Annealing Furnace|AFC 02|PHE|Chemical flushing of door damper|
84|01.10.26|Annealing Furnace|AFC 01|FB|Annealing Furnace Rcirculation fan replacement|Zone 2 fan replaced
83|29.09.26|Caster|Melting furnace 4|CS|HPU line 04 gasket replacement|Tank no 2 (Outside)
82|28.09.26|Caster|Caster 1|GR|Jib Crane grease cleaning and regreasing|New greasing done
81|28.09.26|Pump House|Line 02|PHE|Line 02 Basket strainer cleaning|
80|26.09.26|Caster||BC|Chock Overhauling bearing swap|B4 chock damaged bearing fitted to T3 and T3 fitted to B4
79|26.09.26|Caster|Caster 1|PH|Caster 01 Roll change car chain and Pit pump cleaning|
78|25.09.26|Roll Grinder||GR|Coolant Change Roll Grinder|
77|24.09.26|Tip Oven|New Tip Oven|BC|New tip oven Bearing and shaft replacement|New shaft and bearing replaced
76|23.09.26|Caster|Melting furnace|CS|HPU line 02 gasket replacement|Both tank replaced
75|21.09.26|Caster|Caster 1|GR|Caster 01 drive coupling Checking|Regreasing done
74|21.09.26|Pump House||CS|Pump No 7 gland seal fitting|
73|19.09.26|Caster|Preload|CS|Overhauling of Preload cylinder|New piston fitted
72|18.09.26|EOT Crane|DE BAY Fafeco|CR|Fafeco Crane MH New brake installation|
71|18.09.26|Caster|Melting furnace 4|OH|MFC 04 door replacement|New door installed
70|18.09.26|Caster|Caster 4|GR|Caster 04 drive coupling checking|New greasing done
69|16.09.26|CRM||CS|High Low cylinder replacement|
68|16.09.26|CTL||OH|CTL Banana Roll Rubber replacement|
67|15.09.26|Caster||BC|Chock CH 01 Chock overhauling|
66|14.09.26|Caster||BC|Chock T 07 Overhauling|B12 damaged bearing fitted in T 07
65|14.09.26|Caster||BC|Chock B1 Overhauling|T 8 Chock bearing fitted in B1
64|14.09.26|Caster||BC|Caster 01 Jerk|Bottom chock no CH1 and B2 (D/S)
63|14.09.26|Caster|Caster 3 and 4|OH|Installation of new graphite agitator in line 3 and 4|New type fitted
62|12.09.26|Caster|Caster|BC|B2 Chock Overhauling|Bearing ok
61|11.09.26|Annealing Furnace|AFC 01|PHE|Door Flushing|Chemical flushing
60|10.09.26|EOT Crane|50/15 MT|CR|50/15 MT Brake shoe replacement|CT Brake shoe replaced
59|10.09.26|Caster|Caster 3|OH|Guide out Roll replacement|New type ss 304 roll replaced
58|08.09.26|CTL|CTL|OH|Straightner Roll replacement|
57|07.09.26|Caster|Caster|BC|B12 Chock overhauling|B12 bearing replaced with T7 chock bearing
56|07.09.26|Annealing Furnace|AFC 01|FB|Annealing Furnace Rcirculation fan replacement|Zone 3 fan replaced
55|05.09.26|Caster|Caster 4|BC|Caster 04 Bottom roll chock replacement for jerk complaint|B2 and B12 jerk chock replaced with Ch2 and B5(16/8) Roll
54|03.09.26|Caster|Holding Furnace 04|GR|Hfc Pivot greasing|Done
53|03.09.26|Caster|Caster 4|GR|Winder High temperature greasing|
52|03.09.26|Caster|Holding Furnace 04|BC|HFC 04 Blower replacement|Sound from motor bearing
51|01.09.26|Caster|Caster 1|GR|Winder High temperature greasing|Done in all points
50|01.09.26|Caster|Holding Furnace 01|GR|Hfc Pivot greasing|Greasing done
49|01.09.26|Annealing Furnace|AFC 03|FB|V Belt Replacement of AFC 03|Zone 04 2 Nos V Belt replaced
48|31.08.26|Annealing Furnace|AFC 02|FB|Annealing Furnace Rcirculation fan replacement|Zone 04 replaced
47|29.08.26|Caster|Caster chock|BC|Caster Chock Overhauling B 12|Overhauling done
46|26.08.26|ECR 05|Ventilation system|PH|ECR 05 Ventilation Pump Coupling and all filter replaced|
45|22.8.26|Caster|Caster 2|GR|Line 2 drive coupling Checking and greasing|New grease given, gears found ok
44|20.08.26|EOT Crane|BC Bay Crane|CR|BC Bay 20/5T Brake shoe replacement|New brake shoe fitted of MH
43|19.08.26|Caster|Caster Chock|BC|Caster Chock Overhauling B 12|Some roller found loose
42|18.08.26|Caster|Caster 4|PH|Line 04 Pump 02 replaced|Overhauling pump replaced
41|17.08.26|Caster|Caster 2|PH|Line 02 preload pump 01 replaced|Overhauling pump replaced
40|11.08.26|Annealing Furnace|AFC 03|BC|Afc 03 Chemical Flushing of damper and door duct, all Plummer block removal and regreasing|Chemical flushing
39|07.08.26|Caster|Tip Oven|FB|New tip oven Belt replacement|3 no B 66 belt replaced
38|07.08.26|Caster|Caster 4|GR|Caster 4 High temp greasing of winder|
37|07.08.26|Caster|Caster 2|GR|Caster 2 High temp greasing of winder|
36|07.08.26|Caster|Caster 2|PH|Line 02 Relief valve and check valve replaced|
35|06.08.26|Nitrogen Plant|NE200 Compressor|OH|NE200 Compressor 02 air filter replaced|
34|08.08.26|Annealing Furnace|AFC 02|FB|Afc 02 recirculation fan no 03 replaced|Overhauling fan replacement done
33|07.08.26|Caster|Caster 2 and 4|GR|Caster 2and 4 Winder greasing with high temperature|
32|01.08.26|SL||BC|SL Turnstile Shaft bearing change|Bearing changed
31|01.08.26|CRM||CR|BC Bay 50/15 Aux Hoist Rope replacement|New rope installed
30|01.08.26|Caster|Caster 2|CS|Line 02 Pinch roll top cylinder replacement|Seal replaced
29|31.07.26|General|Roll Grinder|CR|Roll Grinder wheel changed|
28|31.07.26|Compressor|Compressor 01|CS|NE200 Compressor 01 Bull gear seal changed|Seal and sleeve replaced
27|28.07.26|Caster|Melting Furnace|PH|Caster 04 F/c HPP pump hose replaced|New Small hose replaced
26|26.07.26|Caster|Melting Furnace|CS|Modification of Mfc 03 Damper Cylinder|New System installed with 5/3 solenoid valve
25|25.07.26|Pump House|Pump No 03|PH|Surface Run off Pump O/H|
24|24.07.26|Pump House|Softner Tank 02|OH|Softner Unit Resin removal|Complete Revamping is being done
23|22.07.26|Caster|Caster 3|CS|Line 03 O/S Preload cylinder replaced|Gland seal replaced
22|21.07.26|Pump House|Caster 4|PHE|PHE 04 Cleaning|
21|20.07.26|Caster|Caster 3|FB|MFC 03 Damper Removed for repair|Completely burnt and damaged
20|15.07.26|Pump House|PHE 03|PHE|PHE 03 Cleaning|
19|15.07.26|Caster|Caster 3|GR|HFC 03 tilt block regreasing|Both Side grease given
18|14.07.26|Pump House|Surface run off|PH|Overhauling of Surface run off pump no 2|Overhauling , cleaning and painitng done
17|13.07.26|Pump House|Caster 2 and 3|PHE|PHE 01 and 02 cleaning|
16|07.7.26|Caster|MFC 03|CS|Mfc 03 door cylinder Overhauling|Gland seal replaced. Labelled : Cylinder no 2
15|03.07.26|Caster|Caster 3|GR|Lube pump replaced Caster 3 top roll|It was taking high current, Replaced with new
14|02.7.26|Caster|Caster 4|GR|Caster 4 Winder Overhauling|Grease point cleared, high temperature greasing done
13|01.07.26|Pump House|Pump 23|PH|Jockey Pump Replaced with new|New pump installed
12|30.6.26|Pump House|Pump no 4|BC|New mechanical seal fitted pump installed Pump 04|Both seals new, 3307 bearing new
11|27.06.26|Pump House|PHE 04|PHE|Line 04 PHE Cleaning done|
10|27.06.26|Caster|MFC 04|CS|Line 04 Mfc Door cylinder replaced|Removed cylinder : Labelled F/c no 4 cylinder 01, Piston seal replaced Installed cylinder : Labelling pending
9|27.06.26|EOT Crane|BC Bay Crane|BC|BC Bay 20/5T Crane wheel replcaced|Bearing damaged, Wheel assembly with bearing changed. Drive wheel C Bay side
8|25.06.26|Pump House|Caster 3|PHE|Line 03 PHE Cleaning|
7|24.06.2026|Pump House|Pump 25|BC|Pump No 25 Bearing changed|Bearing damaged
6|20.06.2026|Compressor|Compressor 01|PHE|E 75 Compresssor 1 Radiator cleaned|Radiator cleaned
5|09.06.2026|Caster|MFC 01|FB|Mfc 01 blower Overhauling and refitting|Motor overhauling, Cleaning of impeller done
4|06.06.2026|Caster||PH|ELC Machine New Pump Motor set installed|Motor jammed
3|04.06.2026|Caster|Caster 3|GR|Line 03 Caster HPP Complete Oil Replacement|
2|04.06.2026|Caster|Caster 3|PH|New Preload Pump system installed in Caster 03|New system with Proporationate relief valve installed in pump and taken inline
1|03.06.2026|Caster|Caster 2|GR|Caster 2 Winder Overhauling done|All Grease point cleared, New high temperature greasing done"""
