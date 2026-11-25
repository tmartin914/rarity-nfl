import { defineQuestion } from "../scripts/lib/spec";
import { yearList } from "../scripts/lib/queries";

// From https://en.wikipedia.org/wiki/AP_NFL_Rookie_of_the_Year (defensive). 1980 was a tie.
const winners = `
1967 Lem Barney
1968 Claude Humphrey
1969 Joe Greene
1970 Bruce Taylor
1971 Isiah Robertson
1972 Willie Buchanon
1973 Wally Chambers
1974 Jack Lambert
1975 Robert Brazile
1976 Mike Haynes
1977 A. J. Duhe
1978 Al Baker
1979 Jim Haslett
1980 Buddy Curry
1980 Al Richardson
1981 Lawrence Taylor
1982 Chip Banks
1983 Vernon Maxwell
1984 Bill Maas
1985 Duane Bickett
1986 Leslie O'Neal
1987 Shane Conlan
1988 Erik McMillan
1989 Derrick Thomas
1990 Mark Carrier
1991 Mike Croel
1992 Dale Carter
1993 Dana Stubblefield
1994 Tim Bowens
1995 Hugh Douglas
1996 Simeon Rice
1997 Peter Boulware
1998 Charles Woodson
1999 Jevon Kearse
2000 Brian Urlacher
2001 Kendrell Bell
2002 Julius Peppers
2003 Terrell Suggs
2004 Jonathan Vilma
2005 Shawne Merriman
2006 DeMeco Ryans
2007 Patrick Willis
2008 Jerod Mayo
2009 Brian Cushing
2010 Ndamukong Suh
2011 Von Miller
2012 Luke Kuechly
2013 Sheldon Richardson
2014 Aaron Donald
2015 Marcus Peters
2016 Joey Bosa
2017 Marshon Lattimore
2018 Shaquille Leonard
2019 Nick Bosa
2020 Chase Young
2021 Micah Parsons
2022 Sauce Gardner
2023 Will Anderson Jr.
2024 Jared Verse
2025 Carson Schwesinger
`;

export default defineQuestion({
  id: "droy-winners",
  prompt: "Name an NFL Defensive Rookie of the Year",
  category: "Awards",
  note: "AP Defensive Rookie of the Year, 1967 to present.",
  wiki: { "Mike Haynes": "Mike_Haynes_(cornerback)", "Mark Carrier": "Mark_Carrier_(safety)" },
  candidates: () => yearList(winners),
});
