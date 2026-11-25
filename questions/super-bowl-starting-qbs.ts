import { defineQuestion } from "../scripts/lib/spec";
import { yearList } from "../scripts/lib/queries";

// Winning and losing starters, from https://en.wikipedia.org/wiki/List_of_Super_Bowl_starting_quarterbacks
const starters = `
1966 Bart Starr
1966 Len Dawson
1967 Bart Starr
1967 Daryle Lamonica
1968 Joe Namath
1968 Earl Morrall
1969 Len Dawson
1969 Joe Kapp
1970 Johnny Unitas
1970 Craig Morton
1971 Roger Staubach
1971 Bob Griese
1972 Bob Griese
1972 Billy Kilmer
1973 Bob Griese
1973 Fran Tarkenton
1974 Terry Bradshaw
1974 Fran Tarkenton
1975 Terry Bradshaw
1975 Roger Staubach
1976 Ken Stabler
1976 Fran Tarkenton
1977 Roger Staubach
1977 Craig Morton
1978 Terry Bradshaw
1978 Roger Staubach
1979 Terry Bradshaw
1979 Vince Ferragamo
1980 Jim Plunkett
1980 Ron Jaworski
1981 Joe Montana
1981 Ken Anderson
1982 Joe Theismann
1982 David Woodley
1983 Jim Plunkett
1983 Joe Theismann
1984 Joe Montana
1984 Dan Marino
1985 Jim McMahon
1985 Tony Eason
1986 Phil Simms
1986 John Elway
1987 Doug Williams
1987 John Elway
1988 Joe Montana
1988 Boomer Esiason
1989 Joe Montana
1989 John Elway
1990 Jeff Hostetler
1990 Jim Kelly
1991 Mark Rypien
1991 Jim Kelly
1992 Troy Aikman
1992 Jim Kelly
1993 Troy Aikman
1993 Jim Kelly
1994 Steve Young
1994 Stan Humphries
1995 Troy Aikman
1995 Neil O'Donnell
1996 Brett Favre
1996 Drew Bledsoe
1997 John Elway
1997 Brett Favre
1998 John Elway
1998 Chris Chandler
1999 Kurt Warner
1999 Steve McNair
2000 Trent Dilfer
2000 Kerry Collins
2001 Tom Brady
2001 Kurt Warner
2002 Brad Johnson
2002 Rich Gannon
2003 Tom Brady
2003 Jake Delhomme
2004 Tom Brady
2004 Donovan McNabb
2005 Ben Roethlisberger
2005 Matt Hasselbeck
2006 Peyton Manning
2006 Rex Grossman
2007 Eli Manning
2007 Tom Brady
2008 Ben Roethlisberger
2008 Kurt Warner
2009 Drew Brees
2009 Peyton Manning
2010 Aaron Rodgers
2010 Ben Roethlisberger
2011 Eli Manning
2011 Tom Brady
2012 Joe Flacco
2012 Colin Kaepernick
2013 Russell Wilson
2013 Peyton Manning
2014 Tom Brady
2014 Russell Wilson
2015 Peyton Manning
2015 Cam Newton
2016 Tom Brady
2016 Matt Ryan
2017 Nick Foles
2017 Tom Brady
2018 Tom Brady
2018 Jared Goff
2019 Patrick Mahomes
2019 Jimmy Garoppolo
2020 Tom Brady
2020 Patrick Mahomes
2021 Matthew Stafford
2021 Joe Burrow
2022 Patrick Mahomes
2022 Jalen Hurts
2023 Patrick Mahomes
2023 Brock Purdy
2024 Jalen Hurts
2024 Patrick Mahomes
2025 Sam Darnold
2025 Drake Maye
`;

export default defineQuestion({
  id: "super-bowl-starting-qbs",
  prompt: "Name a QB who started a Super Bowl",
  category: "Awards",
  note: "Winning or losing starter, Super Bowl I to present. Years are seasons.",
  wiki: {
    "Ken Anderson": "Ken_Anderson_(quarterback)",
    "Steve Young": "Steve_Young_(quarterback)",
    "Brad Johnson": "Brad_Johnson_(American_football)",
    "Cam Newton": "Cam_Newton",
    "Matt Ryan": "Matt_Ryan_(American_football)",
    "Doug Williams": "Doug_Williams_(quarterback)",
    "Phil Simms": "Phil_Simms",
    "Jim Kelly": "Jim_Kelly",
  },
  candidates: () => yearList(starters),
});
