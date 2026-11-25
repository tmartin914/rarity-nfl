import { defineQuestion } from "../scripts/lib/spec";
import { yearList } from "../scripts/lib/queries";

// From https://en.wikipedia.org/wiki/AP_NFL_Offensive_Player_of_the_Year
const winners = `
1972 Larry Brown
1973 O. J. Simpson
1974 Ken Stabler
1975 Fran Tarkenton
1976 Bert Jones
1977 Walter Payton
1978 Earl Campbell
1979 Earl Campbell
1980 Earl Campbell
1981 Ken Anderson
1982 Dan Fouts
1983 Joe Theismann
1984 Dan Marino
1985 Marcus Allen
1986 Eric Dickerson
1987 Jerry Rice
1988 Roger Craig
1989 Joe Montana
1990 Warren Moon
1991 Thurman Thomas
1992 Steve Young
1993 Jerry Rice
1994 Barry Sanders
1995 Brett Favre
1996 Terrell Davis
1997 Barry Sanders
1998 Terrell Davis
1999 Marshall Faulk
2000 Marshall Faulk
2001 Marshall Faulk
2002 Priest Holmes
2003 Jamal Lewis
2004 Peyton Manning
2005 Shaun Alexander
2006 LaDainian Tomlinson
2007 Tom Brady
2008 Drew Brees
2009 Chris Johnson
2010 Tom Brady
2011 Drew Brees
2012 Adrian Peterson
2013 Peyton Manning
2014 DeMarco Murray
2015 Cam Newton
2016 Matt Ryan
2017 Todd Gurley
2018 Patrick Mahomes
2019 Michael Thomas
2020 Derrick Henry
2021 Cooper Kupp
2022 Justin Jefferson
2023 Christian McCaffrey
2024 Saquon Barkley
2025 Jaxon Smith-Njigba
`;

export default defineQuestion({
  id: "opoy-winners",
  prompt: "Name an NFL Offensive Player of the Year",
  category: "Awards",
  note: "AP Offensive Player of the Year, 1972 to present.",
  wiki: {
    "Larry Brown": "Larry_Brown_(running_back)",
    "Ken Anderson": "Ken_Anderson_(quarterback)",
    "Jerry Rice": "Jerry_Rice",
    "Roger Craig": "Roger_Craig_(American_football)",
    "Steve Young": "Steve_Young_(quarterback)",
    "Chris Johnson": "Chris_Johnson_(running_back)",
    "Cam Newton": "Cam_Newton",
    "Matt Ryan": "Matt_Ryan_(American_football)",
    "Michael Thomas": "Michael_Thomas_(wide_receiver)",
  },
  candidates: () => yearList(winners),
});
