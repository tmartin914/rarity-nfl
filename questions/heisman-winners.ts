import { defineQuestion } from "../scripts/lib/spec";
import { yearList } from "../scripts/lib/queries";

// From https://en.wikipedia.org/wiki/List_of_Heisman_Trophy_winners
const winners = `
1980 George Rogers
1981 Marcus Allen
1982 Herschel Walker
1983 Mike Rozier
1984 Doug Flutie
1985 Bo Jackson
1986 Vinny Testaverde
1987 Tim Brown
1988 Barry Sanders
1989 Andre Ware
1990 Ty Detmer
1991 Desmond Howard
1992 Gino Torretta
1993 Charlie Ward
1994 Rashaan Salaam
1995 Eddie George
1996 Danny Wuerffel
1997 Charles Woodson
1998 Ricky Williams
1999 Ron Dayne
2000 Chris Weinke
2001 Eric Crouch
2002 Carson Palmer
2003 Jason White
2004 Matt Leinart
2005 Reggie Bush
2006 Troy Smith
2007 Tim Tebow
2008 Sam Bradford
2009 Mark Ingram II
2010 Cam Newton
2011 Robert Griffin III
2012 Johnny Manziel
2013 Jameis Winston
2014 Marcus Mariota
2015 Derrick Henry
2016 Lamar Jackson
2017 Baker Mayfield
2018 Kyler Murray
2019 Joe Burrow
2020 DeVonta Smith
2021 Bryce Young
2022 Caleb Williams
2023 Jayden Daniels
2024 Travis Hunter
2025 Fernando Mendoza
`;

export default defineQuestion({
  id: "heisman-winners",
  prompt: "Name a Heisman Trophy winner since 1980",
  category: "Awards",
  note: "College football's Heisman Trophy, 1980 to present.",
  wiki: {
    "George Rogers": "George_Rogers_(American_football)",
    "Tim Brown": "Tim_Brown_(American_football)",
    "Ricky Williams": "Ricky_Williams",
    "Jason White": "Jason_White_(American_football)",
    "Troy Smith": "Troy_Smith",
    "Cam Newton": "Cam_Newton",
    "Charlie Ward": "Charlie_Ward",
  },
  candidates: () => yearList(winners),
});
