# A student ID keeps what was typed

All boxes are (d), a fix. There is no switch, and the server is unchanged: it always refused an ID that is not 1 to 20 digits, but the three boxes dropped the other characters first, so it never saw them. The sentence shown is the one the server already gives for a district ID. `studentDistrictIdUiWiring.test.mjs` holds the three boxes, and `districtIdJourneys.mjs` types letters in a browser. Both held the old dropping before.
