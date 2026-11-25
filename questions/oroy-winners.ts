import { defineQuestion } from "../scripts/lib/spec";
import { yearList } from "../scripts/lib/queries";

// From https://en.wikipedia.org/wiki/AP_NFL_Rookie_of_the_Year (offensive)
const winners = `
1957 Jim Brown
1958 Jimmy Orr
1959 Boyd Dowler
1960 Gail Cogdill
1961 Mike Ditka
1962 Ron Bull
1963 Paul Flatley
1964 Charley Taylor
1965 Gale Sayers
1966 Johnny Roland
1967 Mel Farr
1968 Earl McCullouch
1969 Calvin Hill
1970 Dennis Shaw
1971 John Brockington
1972 Franco Harris
1973 Chuck Foreman
1974 Don Woods
1975 Mike Thomas
1976 Sammy White
1977 Tony Dorsett
1978 Earl Campbell
1979 Ottis Anderson
1980 Billy Sims
1981 George Rogers
1982 Marcus Allen
1983 Eric Dickerson
1984 Louis Lipps
1985 Eddie Brown
1986 Rueben Mayes
1987 Troy Stradford
1988 John Stephens
1989 Barry Sanders
1990 Emmitt Smith
1991 Leonard Russell
1992 Carl Pickens
1993 Jerome Bettis
1994 Marshall Faulk
1995 Curtis Martin
1996 Eddie George
1997 Warrick Dunn
1998 Randy Moss
1999 Edgerrin James
2000 Mike Anderson
2001 Anthony Thomas
2002 Clinton Portis
2003 Anquan Boldin
2004 Ben Roethlisberger
2005 Cadillac Williams
2006 Vince Young
2007 Adrian Peterson
2008 Matt Ryan
2009 Percy Harvin
2010 Sam Bradford
2011 Cam Newton
2012 Robert Griffin III
2013 Eddie Lacy
2014 Odell Beckham Jr.
2015 Todd Gurley
2016 Dak Prescott
2017 Alvin Kamara
2018 Saquon Barkley
2019 Kyler Murray
2020 Justin Herbert
2021 Ja'Marr Chase
2022 Garrett Wilson
2023 C. J. Stroud
2024 Jayden Daniels
2025 Tetairoa McMillan
`;

export default defineQuestion({
  id: "oroy-winners",
  prompt: "Name an NFL Offensive Rookie of the Year",
  category: "Awards",
  note: "AP Offensive Rookie of the Year, 1957 to present.",
  wiki: {
    "George Rogers": "George_Rogers_(American_football)",
    "Mike Thomas": "Mike_Thomas_(running_back)",
    "Ron Bull": "Ronnie_Bull_(American_football)",
    "Eddie Brown": "Eddie_Brown_(wide_receiver)",
    "Cam Newton": "Cam_Newton",
    "Matt Ryan": "Matt_Ryan_(American_football)",
  },
  candidates: () => yearList(winners),
});
