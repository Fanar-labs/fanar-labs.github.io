// Тайминги и все слова ролика — в одном месте. Читают и сцена (scena.html), и звук (zvuk.py). Файл — чистый JSON после «=».
// Правка слова → переснять только его такт: bash sobrat.sh <с> <по> (секунды из «vremya»). Сдвиг времени такта двигает и все
// следующие — тогда переснять от этого такта до конца. {fok} {gr} {vsego} {grupp} подставляются из данных (dannye.js).
window.TAKTY = {
  "vremya": { "kl": 4.0, "gr": 7.0, "fr": 13.0, "zn": 17.0, "ka": 20.5, "vse": 24.0, "dur": 26.5 },
  "slova": {
    "bord":   ["623 game design patterns · 30 cells", "rows: mechanics, dynamics, feelings · columns: parts of a game",
               "from Björk and Holopainen's catalog of game design patterns"],
    "kletka": ["one cell: mechanics × resources", "{fok} names in a list"],
    "gruppy": ["An AI sorts the {fok} into groups", "with plain names, each pattern in exactly one"],
    "fraza":  ["One line for the whole cell", "what the {gr} groups have in common", "mechanics × resources ="],
    "znak":   ["A sign from its column and its row", "resources + mechanics"],
    "karta":  ["A card with two sides", "front: find the cell by eye", "back: read what's inside", "mechanics × resources"],
    "vse":    ["{vsego} patterns · 30 cards · {grupp} groups", "the groups and phrases are an AI's reading of the catalog"]
  }
};
