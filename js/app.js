(() => {
  "use strict";

  const STORAGE_KEY = "dnd5e_sheet_v1";
  const CLOUDINARY_CLOUD_NAME = "dvosyomdy";
  const CLOUDINARY_UPLOAD_PRESET = "profile_pictures";
  const CLOUDINARY_AVATAR_URL_PREFIX = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/`;

  function isCloudinaryAvatar(value) {
    return typeof value === "string" && value.startsWith(CLOUDINARY_AVATAR_URL_PREFIX);
  }


  const CLASSES_DATA = {
    "Artífice": {
      hitDie: 8,
      priority: ["int", "con", "des", "sab", "car", "for"],
      saves: ["con", "int"],
      skills: ["arcanismo", "investigacao"],
      proficiencies: ["Armaduras Leves", "Armaduras Médias", "Escudos", "Armas Simples", "Ferramentas de Ladrão", "Ferramentas de Alquimista"],
      startingArmor: "Armadura de Couro Batido",
      startingShield: 2,
    },
    "Bárbaro": {
      hitDie: 12,
      priority: ["for", "con", "des", "sab", "car", "int"],
      saves: ["for", "con"],
      skills: ["atletismo", "sobrevivencia"],
      proficiencies: ["Armaduras Leves", "Armaduras Médias", "Escudos", "Armas Simples", "Armas Marciais"],
      startingArmor: "Sem Armadura",
      startingShield: 0,
      unarmoredStat: "con",
    },
    "Bardo": {
      hitDie: 8,
      priority: ["car", "des", "con", "sab", "int", "for"],
      saves: ["des", "car"],
      skills: ["atuacao", "persuasao", "enganacao"],
      proficiencies: ["Armaduras Leves", "Armas Simples", "Instrumento Musical"],
      startingArmor: "Armadura de Couro",
      startingShield: 0,
    },
    "Bruxo": {
      hitDie: 8,
      priority: ["car", "con", "des", "sab", "int", "for"],
      saves: ["sab", "car"],
      skills: ["arcanismo", "enganacao"],
      proficiencies: ["Armaduras Leves", "Armas Simples"],
      startingArmor: "Armadura de Couro",
      startingShield: 0,
    },
    "Clérigo": {
      hitDie: 8,
      priority: ["sab", "con", "for", "des", "car", "int"],
      saves: ["sab", "car"],
      skills: ["religiao", "medicina"],
      proficiencies: ["Armaduras Leves", "Armaduras Médias", "Escudos", "Armas Simples"],
      startingArmor: "Brunea",
      startingShield: 2,
    },
    "Druida": {
      hitDie: 8,
      priority: ["sab", "con", "des", "int", "car", "for"],
      saves: ["int", "sab"],
      skills: ["natureza", "percepcao"],
      proficiencies: ["Armaduras Leves", "Armaduras Médias", "Escudos", "Armas Simples", "Kit de Herborismo"],
      startingArmor: "Armadura de Couro",
      startingShield: 2,
    },
    "Feiticeiro": {
      hitDie: 6,
      priority: ["car", "con", "des", "sab", "int", "for"],
      saves: ["con", "car"],
      skills: ["arcanismo", "persuasao"],
      proficiencies: ["Armas Simples"],
      startingArmor: "Sem Armadura",
      startingShield: 0,
    },
    "Guerreiro": {
      hitDie: 10,
      priority: ["for", "con", "des", "sab", "car", "int"],
      saves: ["for", "con"],
      skills: ["atletismo", "percepcao"],
      proficiencies: ["Armaduras Leves", "Armaduras Médias", "Armaduras Pesadas", "Escudos", "Armas Simples", "Armas Marciais"],
      startingArmor: "Cota de Malha",
      startingShield: 2,
    },
    "Ladino": {
      hitDie: 8,
      priority: ["des", "int", "con", "car", "sab", "for"],
      saves: ["des", "int"],
      skills: ["furtividade", "acrobacia", "prestidigitacao", "investigacao"],
      proficiencies: ["Armaduras Leves", "Armas Simples", "Ferramentas de Ladrão"],
      startingArmor: "Armadura de Couro",
      startingShield: 0,
    },
    "Mago": {
      hitDie: 6,
      priority: ["int", "con", "des", "sab", "car", "for"],
      saves: ["int", "sab"],
      skills: ["arcanismo", "investigacao"],
      proficiencies: ["Armas Simples"],
      startingArmor: "Sem Armadura",
      startingShield: 0,
    },
    "Monge": {
      hitDie: 8,
      priority: ["des", "sab", "con", "for", "int", "car"],
      saves: ["for", "des"],
      skills: ["acrobacia", "furtividade"],
      proficiencies: ["Armas Simples", "Instrumento Musical"],
      startingArmor: "Sem Armadura",
      startingShield: 0,
      unarmoredStat: "sab",
    },
    "Paladino": {
      hitDie: 10,
      priority: ["for", "car", "con", "sab", "des", "int"],
      saves: ["sab", "car"],
      skills: ["atletismo", "persuasao"],
      proficiencies: ["Armaduras Leves", "Armaduras Médias", "Armaduras Pesadas", "Escudos", "Armas Simples", "Armas Marciais"],
      startingArmor: "Cota de Malha",
      startingShield: 2,
    },
    "Patrulheiro": {
      hitDie: 10,
      priority: ["des", "sab", "con", "int", "for", "car"],
      saves: ["for", "des"],
      skills: ["sobrevivencia", "percepcao", "furtividade"],
      proficiencies: ["Armaduras Leves", "Armaduras Médias", "Escudos", "Armas Simples", "Armas Marciais"],
      startingArmor: "Brunea",
      startingShield: 0,
    },
  };

  CLASSES_DATA["Guardião"] = CLASSES_DATA["Patrulheiro"];

  const CLASS_ARCHETYPES = {
    "Artífice": ["Alchemist", "Artillerist", "Armorer", "Battle Smith"],
    "Bárbaro": ["Berserker", "Totem Warrior", "Battlerager", "Ancestral Guardian", "Storm Herald", "Zealot", "Beast", "Wild Magic"],
    "Bardo": ["Lore", "Valor", "Glamour", "Swords", "Whispers", "Eloquence", "Creation", "Spirits"],
    "Bruxo": ["Archfey", "Fiend", "Great Old One", "Undying", "Celestial", "Hexblade", "Fathomless", "Genie", "Undead"],
    "Clérigo": ["Knowledge", "Life", "Light", "Nature", "Tempest", "Trickery", "War", "Death", "Arcana", "Forge", "Grave", "Order", "Peace", "Twilight"],
    "Druida": ["Land", "Moon", "Dreams", "Shepherd", "Spores", "Stars", "Wildfire"],
    "Feiticeiro": ["Draconic Bloodline", "Wild Magic", "Storm Sorcery", "Divine Soul", "Shadow Magic", "Aberrant Mind", "Clockwork Soul"],
    "Guerreiro": ["Battle Master", "Champion", "Eldritch Knight", "Purple Dragon Knight", "Samurai", "Cavalier", "Arcane Archer", "Echo Knight", "Psi Warrior", "Rune Knight"],
    "Ladino": ["Arcane Trickster", "Assassin", "Thief", "Mastermind", "Swashbuckler", "Inquisitive", "Scout", "Phantom", "Soulknife"],
    "Mago": ["Abjuration", "Conjuration", "Divination", "Enchantment", "Evocation", "Illusion", "Necromancy", "Transmutation", "Bladesinging", "War Magic", "Chronurgy", "Graviturgy", "Order of Scribes"],
    "Monge": ["Open Hand", "Shadow", "Four Elements", "Long Death", "Sun Soul", "Drunken Master", "Kensei", "Mercy", "Astral Self"],
    "Paladino": ["Devotion", "Ancients", "Vengeance", "Oathbreaker", "Crown", "Conquest", "Redemption", "Glory", "Watchers"],
    "Patrulheiro": ["Hunter", "Beast Master", "Horizon Walker", "Monster Slayer", "Gloom Stalker", "Fey Wanderer", "Swarmkeeper"],
  };
  CLASS_ARCHETYPES["Guardião"] = CLASS_ARCHETYPES["Patrulheiro"];

  const RACES_DATA = {
    "Anão": {
      speedMeters: 7.5,
      bonuses: { con: 2 },
      resistances: ["Veneno"],
      skills: [],
      proficiencies: ["Ferramentas de Ferreiro"],
      subraces: {
        "Anão da Colina": { bonuses: { sab: 1 }, hpPerLevel: 1 },
        "Anão da Montanha": { bonuses: { for: 2 }, proficiencies: ["Armaduras Leves", "Armaduras Médias"] },
        "Duergar": { bonuses: { for: 1 } },
        "Marca da Proteção": { bonuses: { int: 1 } },
      },
    },
    "Draconato": {
      speedMeters: 9,
      bonuses: { for: 2, car: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {
        "Ancestralidade Azul": { resistances: ["Elétrico"] },
        "Ancestralidade Branca": { resistances: ["Frio"] },
        "Ancestralidade Bronze": { resistances: ["Elétrico"] },
        "Ancestralidade Cobre": { resistances: ["Ácido"] },
        "Ancestralidade Dourada": { resistances: ["Fogo"] },
        "Ancestralidade Latão": { resistances: ["Fogo"] },
        "Ancestralidade Negra": { resistances: ["Ácido"] },
        "Ancestralidade Prateada": { resistances: ["Frio"] },
        "Ancestralidade Verde": { resistances: ["Veneno"] },
        "Ancestralidade Vermelha": { resistances: ["Fogo"] },
        "Draconblood": { overrideBaseBonuses: true, bonuses: { for: 2, car: 1 } },
        "Ravenite": { overrideBaseBonuses: true, bonuses: { for: 2, con: 1 } },
      },
    },
    "Elfo": {
      speedMeters: 9,
      bonuses: { des: 2 },
      resistances: [],
      skills: ["percepcao"],
      proficiencies: [],
      subraces: {
        "Alto Elfo": { bonuses: { int: 1 } },
        "Elfo da Floresta": { bonuses: { sab: 1 }, speedMeters: 10.5 },
        "Elfo Negro (Drow)": { bonuses: { car: 1 } },
        "Eladrin": { bonuses: { car: 1 } },
        "Elfo-do-mar": { bonuses: { con: 1 } },
        "Shadar-kai": { bonuses: { con: 1 } },
        "Elfo pálido": { bonuses: { sab: 1 } },
      },
    },
    "Gnomo": {
      speedMeters: 7.5,
      bonuses: { int: 2 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {
        "Gnomo da Floresta": { bonuses: { des: 1 } },
        "Gnomo das Rochas": { bonuses: { con: 1 }, proficiencies: ["Ferramentas de Alquimista"] },
        "Gnomo das Profundezas": { bonuses: { des: 1 } },
        "Marca da Escrita": { overrideBaseBonuses: true, bonuses: { int: 2, car: 1 } },
      },
    },
    "Halfling": {
      speedMeters: 7.5,
      bonuses: { des: 2 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {
        "Pés-Leves": { bonuses: { car: 1 } },
        "Robusto": { bonuses: { con: 1 }, resistances: ["Veneno"] },
        "Fantasma": { bonuses: { sab: 1 } },
        "Marca da Cura": { overrideBaseBonuses: true, bonuses: { sab: 2, des: 1 } },
        "Marca da Hospitalidade": { overrideBaseBonuses: true, bonuses: { car: 2, des: 1 } },
      },
    },
    "Humano": {
      speedMeters: 9,
      bonuses: { for: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {
        "Humano Padrão": { bonuses: {} },
        "Humano Variante": { overrideBaseBonuses: true, flexibleBonuses: 2, skills: ["percepcao"] },
        "Marca da Manipulação": { overrideBaseBonuses: true, bonuses: { sab: 2 }, flexibleBonuses: 1 },
        "Marca da Criação": { overrideBaseBonuses: true, bonuses: { int: 2 }, flexibleBonuses: 1 },
        "Marca da Passagem": { overrideBaseBonuses: true, bonuses: { des: 2 }, flexibleBonuses: 1 },
        "Marca da Sentinela": { overrideBaseBonuses: true, bonuses: { sab: 2, con: 1 } },
      },
    },
    "Meio-Elfo": {
      speedMeters: 9,
      bonuses: { car: 2 },
      flexibleBonuses: 2,
      resistances: [],
      skills: ["percepcao", "persuasao"],
      proficiencies: [],
      subraces: {
        "Padrão": {},
        "Descendência de Alto Elfo": {},
        "Descendência de Elfo da Floresta": { speedMeters: 10.5 },
        "Descendência Drow": {},
        "Marca da Detecção": { overrideBaseBonuses: true, bonuses: { sab: 2 }, flexibleBonuses: 1 },
        "Marca da Tempestade": { overrideBaseBonuses: true, bonuses: { car: 2, des: 1 } },
      },
    },
    "Meio-Orc": {
      speedMeters: 9,
      bonuses: { for: 2, con: 1 },
      resistances: [],
      skills: ["intimidacao"],
      proficiencies: [],
      subraces: {
        "Padrão": {},
        "Marca da Descoberta": { overrideBaseBonuses: true, bonuses: { sab: 2 }, flexibleBonuses: 1 },
      },
    },
    "Tiefling": {
      speedMeters: 9,
      bonuses: { car: 2, int: 1 },
      resistances: ["Fogo"],
      skills: [],
      proficiencies: [],
      subraces: {
        "Linhagem de Asmodeus": {},
        "Linhagem de Baalzebul": {},
        "Linhagem de Mephistopheles": {},
        "Linhagem de Zariel": { overrideBaseBonuses: true, bonuses: { car: 2, for: 1 } },
        "Linhagem de Dispater": { overrideBaseBonuses: true, bonuses: { car: 2, des: 1 } },
        "Linhagem de Fierna": { overrideBaseBonuses: true, bonuses: { car: 2, sab: 1 } },
        "Linhagem de Glasya": { overrideBaseBonuses: true, bonuses: { car: 2, des: 1 } },
        "Linhagem de Levistus": { overrideBaseBonuses: true, bonuses: { car: 2, con: 1 } },
        "Linhagem de Mammon": { overrideBaseBonuses: true, bonuses: { car: 2, int: 1 } },
      },
    },
    "Aarakocra": {
      speedMeters: 7.5,
      bonuses: { des: 2, sab: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Aasimar": {
      speedMeters: 9,
      bonuses: { car: 2 },
      resistances: ["Necrótico", "Radiante"],
      skills: [],
      proficiencies: [],
      subraces: {
        "Protetor": { bonuses: { sab: 1 } },
        "Flagelante": { bonuses: { con: 1 } },
        "Caído": { bonuses: { for: 1 } },
      },
    },
    "Bugbear": {
      speedMeters: 9,
      bonuses: { des: 2, for: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Centauro": {
      speedMeters: 12,
      bonuses: { for: 2, sab: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Changeling": {
      speedMeters: 9,
      bonuses: { car: 2 },
      flexibleBonuses: 1,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Dhampir": {
      speedMeters: 10.5,
      bonuses: {},
      flexibleBonuses: 2,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Firbolg": {
      speedMeters: 9,
      bonuses: { sab: 2, for: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Genasi": {
      speedMeters: 9,
      bonuses: { con: 2 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {
        "Aéreo": { bonuses: { des: 1 }, speedMeters: 10.5 },
        "Terrestre": { bonuses: { for: 1 } },
        "do Fogo": { bonuses: { int: 1 } },
        "da Água": { bonuses: { sab: 1 } },
      },
    },
    "Gith": {
      speedMeters: 9,
      bonuses: {},
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {
        "Githyanki": { bonuses: { int: 1, for: 2 } },
        "Githzerai": { bonuses: { int: 1, sab: 2 } },
      },
    },
    "Goblin": {
      speedMeters: 9,
      bonuses: { des: 2, con: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Golias": {
      speedMeters: 9,
      bonuses: { for: 2, con: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Hobgoblin": {
      speedMeters: 9,
      bonuses: { con: 2, int: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Kalashtar": {
      speedMeters: 9,
      bonuses: { sab: 2, car: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Kenku": {
      speedMeters: 9,
      bonuses: { des: 2, sab: 1 },
      resistances: [],
      skills: ["furtividade", "percepcao"],
      proficiencies: [],
      subraces: {},
    },
    "Kobold": {
      speedMeters: 9,
      bonuses: { des: 2, for: -2 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Leonino": {
      speedMeters: 10.5,
      bonuses: { con: 2, for: 1 },
      resistances: [],
      skills: ["intimidacao"],
      proficiencies: [],
      subraces: {},
    },
    "Homem-lagarto": {
      speedMeters: 9,
      bonuses: { con: 2, sab: 1 },
      resistances: [],
      skills: ["percepcao", "sobrevivencia"],
      proficiencies: [],
      subraces: {},
    },
    "Locathah": {
      speedMeters: 9,
      bonuses: { for: 2, des: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Minotauro": {
      speedMeters: 9,
      bonuses: { for: 2, con: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Orc": {
      speedMeters: 9,
      bonuses: { for: 2, con: 1 },
      resistances: [],
      skills: ["intimidacao"],
      proficiencies: [],
      subraces: {
        "Variante de Eberron": {},
        "Variante de Exandria": {},
      },
    },
    "Reborn": {
      speedMeters: 9,
      bonuses: {},
      flexibleBonuses: 2,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Sátiro": {
      speedMeters: 10.5,
      bonuses: { car: 2, des: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Shifter": {
      speedMeters: 9,
      bonuses: { des: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {
        "Beasthide": { bonuses: { con: 2 } },
        "Longtooth": { bonuses: { for: 2 } },
        "Swiftstride": { bonuses: { des: 2 }, speedMeters: 10.5 },
        "Wildhunt": { bonuses: { sab: 2 } },
      },
    },
    "Híbrido Simic": {
      speedMeters: 9,
      bonuses: { con: 2 },
      flexibleBonuses: 1,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Tabaxi": {
      speedMeters: 9,
      bonuses: { des: 2, car: 1 },
      resistances: [],
      skills: ["percepcao", "furtividade"],
      proficiencies: [],
      subraces: {},
    },
    "Tortle": {
      speedMeters: 9,
      bonuses: { for: 2, sab: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Tritão": {
      speedMeters: 9,
      bonuses: { for: 1, con: 1, car: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Vedalken": {
      speedMeters: 9,
      bonuses: { int: 2, sab: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Verdan": {
      speedMeters: 9,
      bonuses: { con: 1, car: 2 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Warforged": {
      speedMeters: 9,
      bonuses: { con: 2 },
      flexibleBonuses: 1,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Yuan-Ti": {
      speedMeters: 9,
      bonuses: { car: 2, int: 1 },
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Hexblood": {
      speedMeters: 9,
      bonuses: {},
      flexibleBonuses: 2,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Fada": {
      speedMeters: 9,
      bonuses: {},
      flexibleBonuses: 2,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
    "Harengon": {
      speedMeters: 9,
      bonuses: {},
      flexibleBonuses: 2,
      resistances: [],
      skills: [],
      proficiencies: [],
      subraces: {},
    },
  };

  const ARMOR_DATA = {
    "Sem Armadura": { base: 10, maxDes: Infinity },
    "Armadura Acolchoada": { base: 11, maxDes: Infinity },
    "Armadura de Couro": { base: 11, maxDes: Infinity },
    "Armadura de Couro Batido": { base: 12, maxDes: Infinity },
    "Gibão de Peles": { base: 12, maxDes: 2 },
    "Camisão de Malha": { base: 13, maxDes: 2 },
    "Brunea": { base: 14, maxDes: 2 },
    "Peitoral": { base: 14, maxDes: 2 },
    "Meia-Armadura": { base: 15, maxDes: 2 },
    "Cota de Anéis": { base: 14, maxDes: 0 },
    "Cota de Malha": { base: 16, maxDes: 0 },
    "Cota de Talas": { base: 17, maxDes: 0 },
    "Armadura de Placas": { base: 18, maxDes: 0 },
  };

  const RESISTANCES_DND = [
    "Ácido",
    "Contundente",
    "Cortante",
    "Elétrico",
    "Fogo",
    "Frio",
    "Necrótico",
    "Perfurante",
    "Psíquico",
    "Radiante",
    "Trovejante",
    "Veneno",
  ];

  const PROFICIENCIES_DND = [
    "Armaduras Leves",
    "Armaduras Médias",
    "Armaduras Pesadas",
    "Escudos",
    "Armas Simples",
    "Armas Marciais",
    "Ferramentas de Ladrão",
    "Ferramentas de Ferreiro",
    "Ferramentas de Alquimista",
    "Kit de Herborismo",
    "Kit de Venenos",
    "Instrumento Musical",
    "Veículos Terrestres",
    "Veículos Aquáticos",
  ];

  const ATTRIBUTES_LIST = [
    { key: "for", label: "FOR", name: "Força" },
    { key: "des", label: "DES", name: "Destreza" },
    { key: "con", label: "CON", name: "Constituição" },
    { key: "int", label: "INT", name: "Inteligência" },
    { key: "sab", label: "SAB", name: "Sabedoria" },
    { key: "car", label: "CAR", name: "Carisma" },
  ];

  const FULL_CASTERS = new Set(["Artífice", "Bardo", "Clérigo", "Druida", "Feiticeiro", "Mago", "Bruxo"]);
  const HALF_CASTERS = new Set(["Paladino", "Patrulheiro", "Guardião"]);
  const SPELLCASTING_ATTRIBUTE = {
    "Artífice": "INT", "Bardo": "CAR", "Bruxo": "CAR", "Clérigo": "SAB",
    "Druida": "SAB", "Feiticeiro": "CAR", "Mago": "INT",
    "Paladino": "CAR", "Patrulheiro": "SAB", "Guardião": "SAB",
  };

  const SPELL_SLOTS = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [4, 2, 0, 0, 0, 0, 0, 0, 0, 0],
    [4, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [4, 3, 2, 0, 0, 0, 0, 0, 0, 0],
    [4, 3, 3, 0, 0, 0, 0, 0, 0, 0],
    [4, 3, 3, 1, 0, 0, 0, 0, 0, 0],
    [4, 3, 3, 2, 0, 0, 0, 0, 0, 0],
    [4, 3, 3, 2, 1, 0, 0, 0, 0, 0],
    [4, 3, 3, 3, 1, 0, 0, 0, 0, 0],
    [4, 3, 3, 3, 2, 0, 0, 0, 0, 0],
    [4, 3, 3, 3, 2, 1, 0, 0, 0, 0],
    [4, 3, 3, 3, 2, 1, 0, 0, 0, 0],
    [4, 3, 3, 3, 2, 1, 1, 0, 0, 0],
    [4, 3, 3, 3, 2, 1, 1, 0, 0, 0],
    [4, 3, 3, 3, 2, 1, 1, 1, 0, 0],
    [4, 3, 3, 3, 3, 1, 1, 1, 0, 0],
    [4, 3, 3, 3, 3, 1, 1, 1, 1, 0],
    [4, 3, 3, 3, 3, 2, 1, 1, 1, 0],
    [4, 3, 3, 3, 3, 2, 2, 1, 1, 1],
  ];

  const SPELLS_BY_LEVEL = [
    [
      { name: "Rajada de Veneno", classes: ["Druida", "Feiticeiro", "Bruxo", "Mago", "Artífice"], school: "Conjuração", range: "9 m", area: "1 criatura", effect: "Rajada tóxica; o alvo faz resistência de Constituição.", damage: "2d12 veneno" },
      { name: "Chama Sagrada", classes: ["Clérigo"], school: "Evocação", range: "18 m", area: "1 criatura", effect: "Raio flamejante e divino; o alvo faz resistência de Destreza.", damage: "2d8 radiante" },
      { name: "Raio de Gelo", classes: ["Feiticeiro", "Bruxo", "Mago", "Artífice"], school: "Evocação", range: "18 m", area: "1 criatura", effect: "Raio gelado que pode reduzir o deslocamento em 3 m.", damage: "1d8 frio" },
      { name: "Prestidigitação", classes: ["Artífice", "Bardo", "Feiticeiro", "Bruxo", "Mago"], school: "Transmutação", range: "3 m", area: "Objeto ou efeito", effect: "Cria pequenos efeitos mágicos temporários e úteis.", damage: "Nenhum" },
      { name: "Luz", classes: ["Artífice", "Bardo", "Clérigo", "Feiticeiro", "Mago"], school: "Evocação", range: "Toque", area: "Objeto", effect: "Faz um objeto iluminar uma área por até 1 hora.", damage: "Nenhum" },
    ],
    [
      { name: "Mísseis Mágicos", classes: ["Feiticeiro", "Mago", "Artífice"], school: "Evocação", range: "36 m", area: "Até 3 criaturas", effect: "Acerta automaticamente até três criaturas ou combina os projéteis.", damage: "3 × 1d4 + 3 força" },
      { name: "Curar Ferimentos", classes: ["Artífice", "Bardo", "Clérigo", "Druida", "Paladino", "Patrulheiro", "Guardião"], school: "Evocação", range: "Toque", area: "1 criatura", effect: "Recupera pontos de vida e não afeta mortos-vivos ou constructos.", damage: "Cura 1d8 + atributo" },
      { name: "Escudo", classes: ["Feiticeiro", "Mago"], school: "Abjuração", range: "Pessoal", area: "O próprio", effect: "Reação: +5 CA até o início do próximo turno e cancela Mísseis Mágicos.", damage: "Nenhum" },
      { name: "Enfeitiçar Pessoa", classes: ["Bardo", "Clérigo", "Druida", "Feiticeiro", "Bruxo", "Mago"], school: "Encantamento", range: "9 m", area: "1 humanoide", effect: "O alvo fica enfeitiçado por você até a magia acabar ou sofrer dano.", damage: "Nenhum" },
      { name: "Fogo Feérico", classes: ["Artífice", "Bardo", "Druida", "Bruxo"], school: "Evocação", range: "18 m", area: "Cubo de 6 m", effect: "Contornos luminosos impedem invisibilidade e concedem vantagem em ataques.", damage: "Nenhum" },
    ],
    [
      { name: "Bola de Fogo", classes: ["Feiticeiro", "Bruxo", "Mago", "Artífice"], school: "Evocação", range: "45 m", area: "Esfera de 6 m", effect: "Ignora cobertura suave; criaturas fazem resistência de Destreza.", damage: "8d6 fogo" },
      { name: "Invisibilidade", classes: ["Artífice", "Bardo", "Feiticeiro", "Bruxo", "Mago"], school: "Ilusão", range: "Toque", area: "1 criatura", effect: "O alvo fica invisível até atacar, lançar magia ou a concentração acabar.", damage: "Nenhum" },
      { name: "Passos sem Rastro", classes: ["Druida", "Patrulheiro", "Guardião"], school: "Abjuração", range: "Pessoal", area: "Emanação de 9 m", effect: "Você e aliados não deixam rastros por até 1 hora.", damage: "Nenhum" },
      { name: "Chama Contínua", classes: ["Artífice", "Clérigo", "Druida", "Mago"], school: "Evocação", range: "Toque", area: "Objeto", effect: "Cria luz equivalente a uma tocha sem calor, sem consumir chama.", damage: "Nenhum" },
      { name: "Sugestão", classes: ["Bardo", "Feiticeiro", "Bruxo", "Mago"], school: "Encantamento", range: "9 m", area: "1 criatura", effect: "Sugere uma atividade plausível; o alvo faz resistência de Sabedoria.", damage: "Nenhum" },
    ],
    [
      { name: "Relâmpago", classes: ["Feiticeiro", "Bruxo", "Mago", "Druida"], school: "Evocação", range: "Autocast", area: "Linha de 30 m × 1,5 m", effect: "Traço elétrico que pode ricochetear em superfícies próximas.", damage: "8d6 elétrico" },
      { name: "Dissipar Magia", classes: ["Artífice", "Bardo", "Clérigo", "Druida", "Feiticeiro", "Bruxo", "Mago", "Paladino", "Patrulheiro", "Guardião"], school: "Abjuração", range: "36 m", area: "Criatura, objeto ou efeito", effect: "Encerram-se magias em um alvo ou dentro de uma área de 6 m.", damage: "Nenhum" },
      { name: "Voo", classes: ["Feiticeiro", "Bruxo", "Mago", "Artífice"], school: "Transmutação", range: "Toque", area: "1 criatura voluntária", effect: "Concede velocidade de voo de 18 m por até 10 minutos.", damage: "Nenhum" },
      { name: "Rogar Maldição", classes: ["Bardo", "Clérigo", "Bruxo", "Mago"], school: "Necromancia", range: "Toque", area: "1 criatura", effect: "Impõe uma penalidade ou efeito escolhido; o alvo faz resistência de Sabedoria.", damage: "Nenhum" },
    ],
    [
      { name: "Coluna de Chamas", classes: ["Clérigo"], school: "Evocação", range: "18 m", area: "Cilindro de 3 m × 18 m", effect: "Objetos inflamáveis em fogo; criaturas fazem resistência de Destreza.", damage: "4d6 fogo + 4d6 radiante" },
      { name: "Pele-de-Pedra", classes: ["Artífice", "Druida", "Feiticeiro", "Bruxo", "Mago", "Patrulheiro", "Guardião"], school: "Abjuração", range: "Toque", area: "1 criatura", effect: "Concede resistência a dano não mágico por concentração.", damage: "Nenhum" },
      { name: "Tentáculos Negros", classes: ["Bruxo", "Mago"], school: "Conjuração", range: "27 m", area: "Quadrado de 6 m", effect: "Dificulta movimento e prende criaturas no terreno conjurado.", damage: "3d6 contundente" },
    ],
    [
      { name: "Cone de Frio", classes: ["Druida", "Feiticeiro", "Bruxo", "Mago"], school: "Evocação", range: "Pessoal", area: "Cone de 18 m", effect: "Criaturas no cone fazem resistência de Constituição.", damage: "8d8 frio" },
      { name: "Reviver os Mortos", classes: ["Bardo", "Clérigo", "Druida", "Paladino"], school: "Necromancia", range: "Toque", area: "1 criatura morta", effect: "Restaura a vida com 1 PV; não funciona em mortos há mais de 10 dias.", damage: "Nenhum" },
      { name: "Circular de Teleporte", classes: ["Bardo", "Clérigo", "Feiticeiro", "Bruxo", "Mago"], school: "Conjuração", range: "3 m", area: "Círculo de 3 m", effect: "Teleporta criaturas para qualquer círculo permanente conhecido.", damage: "Nenhum" },
    ],
    [
      { name: "Borrão de Movimentos", classes: ["Mago", "Feiticeiro"], school: "Transmutação", range: "Pessoal", area: "O próprio", effect: "Ataques contra você têm desvantagem enquanto houver concentração.", damage: "Nenhum" },
      { name: "Curar em Massa", classes: ["Clérigo", "Druida", "Bardo"], school: "Evocação", range: "18 m", area: "Até 6 criaturas", effect: "Cura criaturas escolhidas em uma área comum.", damage: "Cura 2d8 + atributo" },
      { name: "Cadeia de Relâmpagos", classes: ["Feiticeiro", "Mago"], school: "Evocação", range: "45 m", area: "1 alvo + até 3 próximos", effect: "O primeiro alvo recebe dano e até três outros podem ser atingidos.", damage: "10d8 elétrico" },
    ],
    [
      { name: "Palavra Divina", classes: ["Clérigo"], school: "Evocação", range: "9 m", area: "Criaturas escolhidas", effect: "Ferimentos graves afetam criaturas com pontos de vida baixos.", damage: "Efeito instantâneo" },
      { name: "Prisão de Energia", classes: ["Bardo", "Feiticeiro", "Bruxo", "Mago"], school: "Evocação", range: "27 m", area: "Esfera de 3 m", effect: "Aprisiona o alvo até escapar por resistência ou dissipação.", damage: "Variável" },
    ],
    [
      { name: "Campo Antimagia", classes: ["Clérigo", "Mago"], school: "Abjuração", range: "Pessoal", area: "Esfera de 3 m", effect: "Suprime magias e efeitos mágicos dentro da área.", damage: "Nenhum" },
      { name: "Terremoto", classes: ["Clérigo", "Druida", "Feiticeiro"], school: "Evocação", range: "150 m", area: "Círculo de 30 m", effect: "Trema o solo, derruba estruturas e criaturas podem cair.", damage: "5d6 contundente" },
    ],
    [
      { name: "Desejo", classes: ["Feiticeiro", "Mago"], school: "Conjuração", range: "Pessoal", area: "Até 90 m", effect: "Replica outra magia ou altera a realidade além dos limites comuns.", damage: "Variável" },
      { name: "Parar o Tempo", classes: ["Feiticeiro", "Mago"], school: "Transmutação", range: "Pessoal", area: "Todos os efeitos", effect: "Permite agir várias vezes antes que o tempo volte ao normal.", damage: "Nenhum" },
      { name: "Transformação Verdadeira", classes: ["Bardo", "Clérigo", "Bruxo", "Mago"], school: "Transmutação", range: "9 m", area: "Criatura ou objeto", effect: "Altera permanentemente a forma ou a natureza do alvo.", damage: "Nenhum" },
    ],
  ];

  const SKILLS_DND = [
    { id: "acrobacia", name: "Acrobacia", attr: "DES" },
    { id: "adestramento", name: "Adestramento", attr: "SAB" },
    { id: "arcanismo", name: "Arcanismo", attr: "INT" },
    { id: "atletismo", name: "Atletismo", attr: "FOR" },
    { id: "atuacao", name: "Atuação", attr: "CAR" },
    { id: "enganacao", name: "Enganação", attr: "CAR" },
    { id: "furtividade", name: "Furtividade", attr: "DES" },
    { id: "historia", name: "História", attr: "INT" },
    { id: "intimidacao", name: "Intimidação", attr: "CAR" },
    { id: "intuicao", name: "Intuição", attr: "SAB" },
    { id: "investigacao", name: "Investigação", attr: "INT" },
    { id: "medicina", name: "Medicina", attr: "SAB" },
    { id: "natureza", name: "Natureza", attr: "INT" },
    { id: "percepcao", name: "Percepção", attr: "SAB" },
    { id: "persuasao", name: "Persuasão", attr: "CAR" },
    { id: "prestidigitacao", name: "Prestidigitação", attr: "DES" },
    { id: "religiao", name: "Religião", attr: "INT" },
    { id: "sobrevivencia", name: "Sobrevivência", attr: "SAB" },
  ];

  const INVENTORY_PRESETS = [
    { name: "Adaga", category: "Arma", weight: 0.5, diceCount: 1, diceFaces: 4, damageType: "Perfurante", notes: "Acuidade, leve, arremesso" },
    { name: "Arco Curto", category: "Arma", weight: 1, diceCount: 1, diceFaces: 6, damageType: "Perfurante", notes: "Munição, duas mãos" },
    { name: "Arco Longo", category: "Arma", weight: 1, diceCount: 1, diceFaces: 8, damageType: "Perfurante", notes: "Munição, pesada, duas mãos" },
    { name: "Cajado Arcano", category: "Arma", weight: 2, diceCount: 1, diceFaces: 6, damageType: "Contundente", notes: "Versátil (1d8), foco arcano" },
    { name: "Espada Curta", category: "Arma", weight: 1, diceCount: 1, diceFaces: 6, damageType: "Perfurante", notes: "Acuidade, leve" },
    { name: "Espada Longa", category: "Arma", weight: 1.5, diceCount: 1, diceFaces: 8, damageType: "Cortante", notes: "Versátil (1d10)" },
    { name: "Machado Grande", category: "Arma", weight: 3.5, diceCount: 1, diceFaces: 12, damageType: "Cortante", notes: "Pesada, duas mãos" },
    { name: "Martelo de Guerra", category: "Arma", weight: 1, diceCount: 1, diceFaces: 8, damageType: "Contundente", notes: "Versátil (1d10)" },
    { name: "Rapieira", category: "Arma", weight: 1, diceCount: 1, diceFaces: 8, damageType: "Perfurante", notes: "Acuidade" },
    { name: "Escudo", category: "Armadura", weight: 3, diceCount: 0, diceFaces: 0, damageType: "", notes: "+2 CA" },
    { name: "Armadura de Couro", category: "Armadura", weight: 5, diceCount: 0, diceFaces: 0, damageType: "", notes: "CA 11 + DES" },
    { name: "Cota de Malha", category: "Armadura", weight: 27.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "CA 16 • Furtividade desvantagem" },
    { name: "Poção de Cura", category: "Poção", weight: 0.25, diceCount: 2, diceFaces: 4, damageType: "Cura", notes: "Recupera 2d4 + 2 PV" },
    { name: "Poção de Cura Maior", category: "Poção", weight: 0.25, diceCount: 4, diceFaces: 4, damageType: "Cura", notes: "Recupera 4d4 + 4 PV" },
    { name: "Mochila", category: "Equipamento", weight: 2.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Capacidade 15 kg" },
    { name: "Corda de Cânhamo (15m)", category: "Equipamento", weight: 5, diceCount: 0, diceFaces: 0, damageType: "", notes: "2 PV • CD 17 para arrebentar" },
    { name: "Ração de Viagem (1 dia)", category: "Equipamento", weight: 1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Alimento seco" },
    { name: "Tocha", category: "Equipamento", weight: 0.5, diceCount: 1, diceFaces: 4, damageType: "Fogo", notes: "Luz plena 6m, penumbra +6m (1h)" },
    { name: "Ferramentas de Ladrão", category: "Equipamento", weight: 0.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Abrir fechaduras e desarmar armadilhas" },
    { name: "Foco Druídico / Símbolo Sagrado", category: "Equipamento", weight: 0.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Foco de conjuração" },
    { name: "Alicate de Reparo", category: "Equipamento", weight: 0.4, diceCount: 0, diceFaces: 0, damageType: "", notes: "Ajustar peças, dobrar arames e fazer pequenos reparos" },
    { name: "Algema", category: "Equipamento", weight: 0.6, diceCount: 0, diceFaces: 0, damageType: "", notes: "Contém um par de pulsos; requer chave ou ferramenta para abrir" },
    { name: "Anzol", category: "Equipamento", weight: 0.05, diceCount: 0, diceFaces: 0, damageType: "", notes: "Usado com linha para pesca" },
    { name: "Apito", category: "Equipamento", weight: 0.05, diceCount: 0, diceFaces: 0, damageType: "", notes: "Sinal sonoro audível a longa distância" },
    { name: "Aparelho de Escuta", category: "Equipamento", weight: 0.3, diceCount: 0, diceFaces: 0, damageType: "", notes: "Amplifica sons do outro lado de portas e paredes finas" },
    { name: "Balde Dobrável", category: "Equipamento", weight: 0.4, diceCount: 0, diceFaces: 0, damageType: "", notes: "Recipiente flexível para água, coleta ou transporte" },
    { name: "Bastão de Sinalização", category: "Equipamento", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Produz luz colorida por alguns minutos" },
    { name: "Bateria Portátil", category: "Equipamento", weight: 0.3, diceCount: 0, diceFaces: 0, damageType: "", notes: "Fonte de energia para pequenos aparelhos" },
    { name: "Binóculo Compacto", category: "Equipamento", weight: 0.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Aproxima objetos distantes; útil para vigiar e explorar" },
    { name: "Bússola", category: "Equipamento", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Indica o norte magnético" },
    { name: "Caderno Impermeável", category: "Equipamento", weight: 0.25, diceCount: 0, diceFaces: 0, damageType: "", notes: "Anotações e mapas resistentes à água" },
    { name: "Cadeado", category: "Equipamento", weight: 0.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Trava baús, portas e correntes; inclui uma chave" },
    { name: "Cantil", category: "Equipamento", weight: 0.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Armazena até 1 litro de líquido" },
    { name: "Capa de Chuva", category: "Equipamento", weight: 0.7, diceCount: 0, diceFaces: 0, damageType: "", notes: "Protege roupas e equipamentos de chuva leve" },
    { name: "Canivete Multiuso", category: "Equipamento", weight: 0.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Pequena lâmina, tesoura e ferramentas básicas" },
    { name: "Caneca Metálica", category: "Equipamento", weight: 0.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Recipiente resistente para beber ou aquecer líquidos" },
    { name: "Cartucho Filtrante", category: "Equipamento", weight: 0.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Peça de reposição para máscara ou filtro portátil" },
    { name: "Corda de Escalada (30 m)", category: "Equipamento", weight: 6, diceCount: 0, diceFaces: 0, damageType: "", notes: "Corda reforçada com marcações de distância" },
    { name: "Curativo Compressivo", category: "Poção", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "Cura", notes: "Ajuda a conter sangramentos; não substitui tratamento" },
    { name: "Estojo de Primeiros Socorros", category: "Equipamento", weight: 1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Gaze, tesoura, pinças e materiais básicos para curativos" },
    { name: "Filtro Portátil de Água", category: "Equipamento", weight: 0.4, diceCount: 0, diceFaces: 0, damageType: "", notes: "Filtra sedimentos e impurezas de água coletada" },
    { name: "Fita Adesiva Reforçada", category: "Equipamento", weight: 0.3, diceCount: 0, diceFaces: 0, damageType: "", notes: "Reparos rápidos, vedação e fixação de objetos" },
    { name: "Gancho de Escalada", category: "Equipamento", weight: 1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Pode ser preso a uma corda para alcançar saliências" },
    { name: "Giz de Marcação", category: "Equipamento", weight: 0.05, diceCount: 0, diceFaces: 0, damageType: "", notes: "Marca trilhas, portas e pontos de referência" },
    { name: "Garrafa Térmica", category: "Equipamento", weight: 0.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Mantém bebidas quentes ou frias por várias horas" },
    { name: "Kit de Costura", category: "Equipamento", weight: 0.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Agulhas, linha, botões e pequenos remendos" },
    { name: "Kit de Disfarce", category: "Equipamento", weight: 1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Tintas, peruca e acessórios para alterar a aparência" },
    { name: "Kit de Pesca", category: "Equipamento", weight: 0.8, diceCount: 0, diceFaces: 0, damageType: "", notes: "Linha, anzóis, boias e iscas artificiais" },
    { name: "Kit de Primeiros Socorros", category: "Equipamento", weight: 1.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Suprimentos para limpar e tratar ferimentos leves" },
    { name: "Lanterna", category: "Equipamento", weight: 0.6, diceCount: 0, diceFaces: 0, damageType: "", notes: "Ilumina uma área à frente; requer bateria ou combustível" },
    { name: "Lente de Aumento", category: "Equipamento", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Ajuda a examinar detalhes pequenos e inscrições" },
    { name: "Lona Impermeável", category: "Equipamento", weight: 2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Cobertura para carga, abrigo ou proteção contra chuva" },
    { name: "Mapa Regional", category: "Equipamento", weight: 0.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Representa estradas, rios e localidades conhecidas" },
    { name: "Máscara contra Fumaça", category: "Equipamento", weight: 0.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Reduz a inalação de fumaça e partículas por tempo limitado" },
    { name: "Manta Térmica", category: "Equipamento", weight: 0.15, diceCount: 0, diceFaces: 0, damageType: "", notes: "Leve e compacta; ajuda a conservar calor corporal" },
    { name: "Óculos de Proteção", category: "Equipamento", weight: 0.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Protege os olhos de poeira, faíscas e respingos" },
    { name: "Pá Dobrável", category: "Equipamento", weight: 1.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Compacta para escavar, abrir valas ou remover entulho" },
    { name: "Pederneira", category: "Equipamento", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Produz faíscas para acender fogo" },
    { name: "Pé de Cabra", category: "Equipamento", weight: 2.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Alavanca para abrir caixas, portas e remover tábuas" },
    { name: "Pílulas Purificadoras", category: "Poção", weight: 0.05, diceCount: 0, diceFaces: 0, damageType: "", notes: "Tratam pequenas quantidades de água; uso único por dose" },
    { name: "Pincel e Tinta", category: "Equipamento", weight: 0.4, diceCount: 0, diceFaces: 0, damageType: "", notes: "Para escrever, pintar símbolos ou marcar superfícies" },
    { name: "Rádio Comunicador", category: "Equipamento", weight: 0.4, diceCount: 0, diceFaces: 0, damageType: "", notes: "Comunicação a curta distância; pode exigir recarga" },
    { name: "Rede de Captura", category: "Equipamento", weight: 2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Rede dobrável para capturar ou imobilizar criaturas pequenas" },
    { name: "Saco de Dormir", category: "Equipamento", weight: 1.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Isolamento básico para dormir ao ar livre" },
    { name: "Saco Estanque", category: "Equipamento", weight: 0.3, diceCount: 0, diceFaces: 0, damageType: "", notes: "Mantém documentos e objetos secos" },
    { name: "Serrote Compacto", category: "Equipamento", weight: 0.8, diceCount: 0, diceFaces: 0, damageType: "", notes: "Serra dobrável para madeira e galhos" },
    { name: "Sinalizador Luminoso", category: "Equipamento", weight: 0.2, diceCount: 0, diceFaces: 0, damageType: "", notes: "Emite luz intensa para sinalização por alguns minutos" },
    { name: "Spray Antisséptico", category: "Poção", weight: 0.15, diceCount: 0, diceFaces: 0, damageType: "", notes: "Limpa pequenos ferimentos; frasco de uso limitado" },
    { name: "Talabarte de Segurança", category: "Equipamento", weight: 0.8, diceCount: 0, diceFaces: 0, damageType: "", notes: "Prende o usuário a uma corda ou ponto de ancoragem" },
    { name: "Tenda Leve", category: "Equipamento", weight: 2.5, diceCount: 0, diceFaces: 0, damageType: "", notes: "Abrigo compacto para uma ou duas pessoas" },
    { name: "Termômetro", category: "Equipamento", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Mede a temperatura do ambiente ou de líquidos" },
    { name: "Trava Portátil de Porta", category: "Equipamento", weight: 0.3, diceCount: 0, diceFaces: 0, damageType: "", notes: "Reforça temporariamente uma porta fechada" },
    { name: "Tubo de Respiração", category: "Equipamento", weight: 0.3, diceCount: 0, diceFaces: 0, damageType: "", notes: "Permite respirar com o rosto próximo à superfície da água" },
    { name: "Vara Telescópica", category: "Equipamento", weight: 1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Alcança locais altos ou distantes; pode servir como haste de sondagem" },
    { name: "Vela", category: "Equipamento", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "", notes: "Fonte de luz fraca e portátil" },
    { name: "Vendas", category: "Poção", weight: 0.1, diceCount: 0, diceFaces: 0, damageType: "Cura", notes: "Rolo de tecido para cobrir ferimentos ou imobilizar" },
  ].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  const CLASS_STARTING_KITS = {
    "Artífice": ["Espada Curta", "Ferramentas de Ladrão", "Escudo", "Mochila", "Ração de Viagem (1 dia)"],
    "Bárbaro": ["Machado Grande", "Adaga", "Mochila", "Ração de Viagem (1 dia)", "Tocha"],
    "Bardo": ["Rapieira", "Adaga", "Armadura de Couro", "Mochila"],
    "Bruxo": ["Adaga", "Cajado Arcano", "Armadura de Couro", "Mochila"],
    "Clérigo": ["Martelo de Guerra", "Escudo", "Foco Druídico / Símbolo Sagrado", "Mochila"],
    "Druida": ["Cajado Arcano", "Escudo", "Armadura de Couro", "Foco Druídico / Símbolo Sagrado", "Mochila"],
    "Feiticeiro": ["Adaga", "Cajado Arcano", "Mochila", "Tocha"],
    "Guerreiro": ["Espada Longa", "Escudo", "Cota de Malha", "Mochila", "Ração de Viagem (1 dia)"],
    "Ladino": ["Rapieira", "Arco Curto", "Adaga", "Armadura de Couro", "Ferramentas de Ladrão", "Mochila"],
    "Mago": ["Cajado Arcano", "Adaga", "Mochila", "Tocha"],
    "Monge": ["Espada Curta", "Adaga", "Mochila", "Ração de Viagem (1 dia)"],
    "Paladino": ["Espada Longa", "Escudo", "Cota de Malha", "Foco Druídico / Símbolo Sagrado", "Mochila"],
    "Patrulheiro": ["Arco Longo", "Espada Curta", "Mochila", "Corda de Cânhamo (15m)", "Ração de Viagem (1 dia)"],
  };
  CLASS_STARTING_KITS["Guardião"] = CLASS_STARTING_KITS["Patrulheiro"];

  function createDefaultState() {
    const saves = {};
    for (const a of ATTRIBUTES_LIST) saves[a.key] = 0;

    const skills = {};
    for (const skill of SKILLS_DND) skills[skill.id] = { profMult: 0, outros: 0 };

    return {
      avatar: "",
      identity: {
        personagem: "",
        jogador: "",
        origem: "",
        classe: "",
        arquetipo: "",
        raca: "",
        subraca: "",
      },
      attributes: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 },
      status: { nivel: 0, proficiencia: 0, deslMetros: 0 },
      resources: {
        pv: { current: 0, max: 0 },
        pvTemp: { current: 0, max: 0 },
        dadosVida: { current: 0, max: 0 },
      },
      defense: {
        base: 0,
        escudo: 0,
        outros: 0,
        iniciativa: 0,
        percepcaoPassiva: 0,
      },
      details: {
        armadura: "",
        resistencias: [],
        proficiencias: [],
      },
      inventory: {
        coins: { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 },
        items: [],
      },
      saves,
      skills,
    };
  }

  function mergeState(base, incoming) {
    if (!incoming || typeof incoming !== "object") return base;
    const next = createDefaultState();

    next.avatar = typeof incoming.avatar === "string" ? incoming.avatar : "";
    for (const key of Object.keys(next.identity)) {
      if (typeof incoming.identity?.[key] === "string") next.identity[key] = incoming.identity[key];
    }
    for (const key of Object.keys(next.attributes)) {
      const val = Number(incoming.attributes?.[key]);
      next.attributes[key] = Number.isFinite(val) ? val : 0;
    }
    for (const key of Object.keys(next.status)) {
      const val = Number(incoming.status?.[key]);
      next.status[key] = Number.isFinite(val) ? val : 0;
    }
    for (const resKey of Object.keys(next.resources)) {
      const cur = Number(incoming.resources?.[resKey]?.current);
      const max = Number(incoming.resources?.[resKey]?.max);
      next.resources[resKey].current = Number.isFinite(cur) ? cur : 0;
      next.resources[resKey].max = Number.isFinite(max) ? max : 0;
    }
    for (const key of Object.keys(next.defense)) {
      const val = Number(incoming.defense?.[key]);
      next.defense[key] = Number.isFinite(val) ? val : 0;
    }
    if (typeof incoming.details?.armadura === "string") next.details.armadura = incoming.details.armadura;
    if (Array.isArray(incoming.details?.resistencias)) {
      next.details.resistencias = incoming.details.resistencias.filter((v) => RESISTANCES_DND.includes(v));
    }
    if (Array.isArray(incoming.details?.proficiencias)) {
      next.details.proficiencias = incoming.details.proficiencias.filter((v) => PROFICIENCIES_DND.includes(v));
    }
    for (const a of ATTRIBUTES_LIST) {
      next.saves[a.key] = Number(incoming.saves?.[a.key]) === 1 ? 1 : 0;
    }
    for (const skill of SKILLS_DND) {
      const s = incoming.skills?.[skill.id];
      const profMult = Number(s?.profMult);
      const outros = Number(
        s?.outros ??
        s?.outro ??
        s?.other ??
        s?.bonusOutros ??
        s?.bonus ??
        0
      );
      next.skills[skill.id] = {
        profMult: [0, 1, 2].includes(profMult) ? profMult : 0,
        outros: Number.isFinite(outros) ? outros : 0,
      };
    }

    if (incoming.inventory?.coins) {
      for (const coin of Object.keys(next.inventory.coins)) {
        const val = Number(incoming.inventory.coins[coin]);
        next.inventory.coins[coin] = Number.isFinite(val) && val >= 0 ? val : 0;
      }
    }
    if (Array.isArray(incoming.inventory?.items)) {
      next.inventory.items = incoming.inventory.items
        .filter((it) => it && typeof it.name === "string" && it.name.trim() !== "")
        .map((it) => ({
          id: typeof it.id === "string" ? it.id : `item_${Math.random().toString(36).slice(2, 9)}`,
          name: it.name.trim(),
          category: typeof it.category === "string" ? it.category : "Equipamento",
          qty: Math.max(1, Number(it.qty) || 1),
          weight: Math.max(0, Number(it.weight) || 0),
          diceCount: Math.max(0, Number(it.diceCount) || 0),
          diceFaces: Math.max(0, Number(it.diceFaces) || 0),
          damageType: typeof it.damageType === "string" ? it.damageType : "",
          notes: typeof it.notes === "string" ? it.notes : "",
          equipped: Boolean(it.equipped),
        }));
    }

    return next;
  }

  const IS_MASTER_MODE = document.body?.dataset?.mode === "master";

  function getTotalVitality(sheetState) {
    return (
      (Number(sheetState.resources?.pv?.current) || 0) +
      (Number(sheetState.resources?.pvTemp?.current) || 0)
    );
  }

  function triggerVitalityFlash(previousTotal, nextTotal) {
    if (IS_MASTER_MODE || previousTotal === nextTotal) return;

    let flash = document.getElementById("vitality-flash");
    if (!flash) {
      flash = document.createElement("div");
      flash.id = "vitality-flash";
      flash.className = "vitality-flash";
      flash.setAttribute("aria-hidden", "true");
      document.body.appendChild(flash);
    }

    flash.dataset.type = nextTotal < previousTotal ? "damage" : "healing";
    flash.classList.remove("active");
    void flash.offsetWidth;
    flash.classList.add("active");
  }

  function loadState() {
    if (IS_MASTER_MODE) return createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return mergeState(createDefaultState(), JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();
  let toastTimer = null;

  function saveState(broadcast = true) {
    if (!IS_MASTER_MODE) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignora erro caso localStorage esteja indisponível
      }
    }
    if (broadcast) {
      window.dispatchEvent(new CustomEvent("rpg:change", { detail: { state: structuredClone(state), source: "local" } }));
    }
  }

  function getRaceAttributeBonuses() {
    const race = RACES_DATA[state.identity.raca] || null;
    const subrace = race?.subraces?.[state.identity.subraca] || null;
    const bonuses = {};

    if (race && !subrace?.overrideBaseBonuses) {
      for (const [key, bonus] of Object.entries(race.bonuses || {})) {
        bonuses[key] = (bonuses[key] || 0) + (Number(bonus) || 0);
      }
    }
    if (subrace?.bonuses) {
      for (const [key, bonus] of Object.entries(subrace.bonuses)) {
        bonuses[key] = (bonuses[key] || 0) + (Number(bonus) || 0);
      }
    }

    return bonuses;
  }

  function getAttrModifier(attrKey) {
    const key = attrKey.toLowerCase();
    const manualScore = Number(state.attributes[key]) || 0;
    const racialBonus = getRaceAttributeBonuses()[key] || 0;
    if (manualScore === 0 && racialBonus === 0) return 0;

    const effectiveScore = (manualScore === 0 ? 10 : manualScore) + racialBonus;
    return Math.floor((effectiveScore - 10) / 2);
  }

  function formatSigned(num) {
    return num > 0 ? `+${num}` : String(num);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function getProficiencyFromLevel(level) {
    if (level <= 0) return 0;
    return Math.ceil(level / 4) + 1;
  }

  function getSkillBonus(skillId) {
    const meta = SKILLS_DND.find((s) => s.id === skillId);
    if (!meta) return 0;
    const { profMult, outros } = state.skills[skillId];
    const attrMod = getAttrModifier(meta.attr);
    const profBonus = Number(state.status.proficiencia) || 0;
    return attrMod + profMult * profBonus + (Number(outros) || 0);
  }

  function computeHitPoints() {
    const cls = CLASSES_DATA[state.identity.classe];
    const nivel = Number(state.status.nivel) || 0;
    if (!cls || nivel <= 0) return 0;

    const conMod = getAttrModifier("con");
    const race = RACES_DATA[state.identity.raca];
    const subrace = race?.subraces?.[state.identity.subraca];
    const extraPerLevel = (subrace?.hpPerLevel || 0) + (race?.hpPerLevel || 0);

    const lvl1 = Math.max(1, cls.hitDie + conMod + extraPerLevel);
    if (nivel === 1) return lvl1;

    const avgGain = cls.hitDie / 2 + 1;
    const perNextLevel = Math.max(1, avgGain + conMod + extraPerLevel);
    return lvl1 + (nivel - 1) * perNextLevel;
  }

  function computeEffectiveDesForCA() {
    const desMod = getAttrModifier("des");
    const armor = ARMOR_DATA[state.details.armadura];
    if (!armor) return desMod;
    if (armor.maxDes === 0) return 0;
    return Math.min(desMod, armor.maxDes);
  }

  function applyDerivedNumbersFromStats({ updateArmorDefense = false, updateHP = false } = {}) {
    const cls = CLASSES_DATA[state.identity.classe];
    const hasBuild = Boolean(state.identity.classe || state.identity.raca || state.identity.subraca);

    if (updateArmorDefense) {
      const armor = ARMOR_DATA[state.details.armadura];
      if (armor) {
        state.defense.base = armor.base;
      } else {
        state.defense.base = hasBuild ? 10 : 0;
      }

      if (cls?.unarmoredStat && (!state.details.armadura || state.details.armadura === "Sem Armadura")) {
        state.defense.outros = getAttrModifier(cls.unarmoredStat);
      } else if (!state.details.armadura && !hasBuild) {
        state.defense.outros = 0;
      } else if (cls?.unarmoredStat && state.details.armadura !== "Sem Armadura") {
        state.defense.outros = 0;
      }
    }

    if (updateHP) {
      const hp = computeHitPoints();
      state.resources.pv.max = hp;
      state.resources.pv.current = hp;
      const nivel = Number(state.status.nivel) || 0;
      state.resources.dadosVida.max = cls ? nivel : 0;
      state.resources.dadosVida.current = cls ? nivel : 0;
    }

    if (hasBuild || state.status.nivel > 0 || Object.values(state.attributes).some((v) => v > 0)) {
      state.defense.iniciativa = getAttrModifier("des");
      state.defense.percepcaoPassiva = 10 + getSkillBonus("percepcao");
    } else {
      state.defense.iniciativa = 0;
      state.defense.percepcaoPassiva = 0;
    }
  }

  // Calcula bônus derivados ao selecionar raça, sub-raça ou classe.
  // Valores dos atributos continuam sendo informados manualmente.
  function applyBuildCalculations() {
    const className = state.identity.classe;
    const raceName = state.identity.raca;
    const subraceName = state.identity.subraca;

    const cls = CLASSES_DATA[className] || null;
    const race = RACES_DATA[raceName] || null;
    const subrace = race?.subraces?.[subraceName] || null;

    // Se nenhuma seleção ativa, zera tudo
    if (!cls && !race && !subrace) {
      const savedIdentity = { ...state.identity };
      const savedAvatar = state.avatar;
      const savedAttributes = { ...state.attributes };
      state = createDefaultState();
      state.identity = savedIdentity;
      state.avatar = savedAvatar;
      state.attributes = savedAttributes;
      updateBuildBanner();
      updateSpellsTab();
      return;
    }

    // Garante nível mínimo 1 ao escolher classe
    if (cls && state.status.nivel === 0) {
      state.status.nivel = 1;
    }
    state.status.proficiencia = getProficiencyFromLevel(state.status.nivel);

    // Os atributos são informados manualmente. Esta função calcula apenas bônus derivados.

    // 1. Deslocamento (Raça/Sub-raça + bônus de Monge/Bárbaro)
    let speed = subrace?.speedMeters || race?.speedMeters || (cls ? 9 : 0);
    if (speed > 0 && cls) {
      if (className === "Monge" && state.status.nivel >= 2) {
        const monkBonus = state.status.nivel >= 18 ? 9 : state.status.nivel >= 14 ? 7.5 : state.status.nivel >= 10 ? 6 : state.status.nivel >= 6 ? 4.5 : 3;
        speed += monkBonus;
      } else if (className === "Bárbaro" && state.status.nivel >= 5) {
        speed += 3;
      }
    }
    state.status.deslMetros = speed;

    // 2. Salvaguardas da classe
    for (const a of ATTRIBUTES_LIST) {
      state.saves[a.key] = cls?.saves.includes(a.key) ? 1 : 0;
    }

    // 3. Perícias automáticas (Raça + Sub-raça + Classe)
    const activeSkills = new Set([
      ...(race?.skills || []),
      ...(subrace?.skills || []),
      ...(cls?.skills || []),
    ]);
    for (const s of SKILLS_DND) {
      state.skills[s.id].profMult = activeSkills.has(s.id) ? 1 : 0;
    }

    // 4. Resistências (Raça + Sub-raça)
    const activeRes = new Set([
      ...(race?.resistances || []),
      ...(subrace?.resistances || []),
    ]);
    state.details.resistencias = RESISTANCES_DND.filter((r) => activeRes.has(r));

    // 5. Proficiências (Raça + Sub-raça + Classe)
    const activeProf = new Set([
      ...(race?.proficiencies || []),
      ...(subrace?.proficiencies || []),
      ...(cls?.proficiencies || []),
    ]);
    state.details.proficiencias = PROFICIENCIES_DND.filter((p) => activeProf.has(p));

    // 6. Armadura, Escudo, CA, PV, Dados de Vida, Iniciativa e Percepção Passiva
    if (cls) {
      state.details.armadura = cls.startingArmor;
      state.defense.escudo = cls.startingShield;
    } else {
      state.details.armadura = "Sem Armadura";
      state.defense.escudo = 0;
    }

    applyDerivedNumbersFromStats({ updateArmorDefense: true, updateHP: true });
    updateBuildBanner();
    updateSpellsTab();
  }

  function getSpellcasterConfig() {
    const className = state.identity.classe;
    const raceName = state.identity.raca;
    const subraceName = state.identity.subraca;
    const level = Math.max(0, Math.min(20, Number(state.status.nivel) || 0));

    if (SPELLCASTING_ATTRIBUTE[className]) {
      const attr = SPELLCASTING_ATTRIBUTE[className];
      const attrKey = attr.toLowerCase();
      const attrMod = getAttrModifier(attrKey);
      return {
        kind: "Classe",
        name: className,
        attribute: attr,
        attack: formatSigned(Number(state.status.proficiencia || 0) + attrMod),
        saveDc: 8 + (Number(state.status.proficiencia || 0) + attrMod),
      };
    }

    if (
      (className === "Guerreiro" && state.identity.arquetipo === "Eldritch Knight") ||
      (className === "Ladino" && state.identity.arquetipo === "Arcane Trickster")
    ) {
      const attr = "INT";
      const attrMod = getAttrModifier(attr.toLowerCase());
      return {
        kind: "Arquétipo",
        name: state.identity.arquetipo,
        attribute: attr,
        attack: formatSigned(Number(state.status.proficiencia || 0) + attrMod),
        saveDc: 8 + (Number(state.status.proficiencia || 0) + attrMod),
      };
    }

    if (raceName === "Tiefling") {
      return { kind: "Racial", name: "Magias raciais de Tiefling", attribute: "CAR", attack: null, saveDc: null };
    }

    if (raceName === "Elfo" && ["Alto Elfo", "Elfo Negro (Drow)"].includes(subraceName)) {
      return { kind: "Racial", name: subraceName, attribute: "INT", attack: null, saveDc: null };
    }

    return null;
  }

  function getSpellSlots(className, level) {
    if (FULL_CASTERS.has(className) && className !== "Bruxo") {
      return SPELL_SLOTS[level] || [];
    }
    if (className === "Bruxo") {
      const pactLevel = level >= 17 ? 5 : level >= 11 ? 4 : level >= 9 ? 3 : level >= 5 ? 2 : 1;
      const slots = level >= 2 ? 2 : level >= 1 ? 1 : 0;
      const result = Array(10).fill(0);
      result[pactLevel] = slots;
      return result;
    }
    if (HALF_CASTERS.has(className)) {
      const casterLevel = Math.floor((level + 1) / 2);
      return SPELL_SLOTS[casterLevel] || [];
    }
    if (
      (state.identity.classe === "Guerreiro" && state.identity.arquetipo === "Eldritch Knight") ||
      (state.identity.classe === "Ladino" && state.identity.arquetipo === "Arcane Trickster")
    ) {
      const casterLevel = level >= 19 ? 7 : level >= 13 ? 6 : level >= 10 ? 5 : level >= 7 ? 4 : level >= 4 ? 3 : level >= 3 ? 2 : 1;
      return SPELL_SLOTS[casterLevel] || [];
    }
    return [];
  }

  function getSpellCircleUnlockLevel(spellLevel) {
    for (let characterLevel = 1; characterLevel <= 20; characterLevel++) {
      const slots = getSpellSlots(state.identity.classe, characterLevel);
      if ((slots[spellLevel] || 0) > 0) return characterLevel;
    }
    return null;
  }

  function updateSpellsTab() {
    const container = document.getElementById("spells-content");
    if (!container) return;

    const config = getSpellcasterConfig();
    const level = Math.max(0, Math.min(20, Number(state.status.nivel) || 0));
    const className = state.identity.classe;
    const archetype = state.identity.arquetipo;
    if (!config) {
      container.innerHTML = `<div class="spells-unavailable"><strong>Este personagem não pode utilizar magia.</strong></div>`;
      return;
    }

    const slots = getSpellSlots(state.identity.classe, level);
    const summary = `
      <div class="spells-summary">
        <div class="spell-stat"><strong>${escapeHtml(config.attribute)}</strong><span>Atributo</span></div>
        <div class="spell-stat"><strong>${config.attack || "—"}</strong><span>Ataque mágico</span></div>
        <div class="spell-stat"><strong>${config.saveDc || "—"}</strong><span>CD de resistência</span></div>
      </div>`;

    let levelsHtml = "";
    for (let spellLevel = 0; spellLevel <= 9; spellLevel++) {
      const levelRequired = spellLevel === 0 ? 1 : getSpellCircleUnlockLevel(spellLevel);
      const unlocked = spellLevel === 0
        ? level >= 1
        : (slots[spellLevel] || 0) > 0;
      const slotCount = spellLevel === 0 ? null : (slots[spellLevel] || 0);
      if (spellLevel > 9) continue;

      const catalogIndex = Math.min(spellLevel, SPELLS_BY_LEVEL.length - 1);
      let spells = SPELLS_BY_LEVEL[catalogIndex] || [];
      spells = spells.filter((spell) => {
        if (spellLevel === 0) return spell.classes.includes(className);
        if (spell.classes.includes(className)) return true;
        if (className === "Guerreiro" && archetype === "Eldritch Knight") return spell.classes.includes("Mago");
        if (className === "Ladino" && archetype === "Arcane Trickster") return spell.classes.includes("Mago");
        return false;
      });
      if (!spells.length) {
        spells = [{
          name: "Nenhuma magia conhecida",
          school: "Catálogo",
          range: "—",
          area: "—",
          effect: "Esta classe não possui magias desta lista no conjunto atual.",
          damage: "Nenhum",
        }];
      }

      const cards = spells.map((spell) => `
        <div class="spell-card ${unlocked ? "" : "locked"}">
          <span class="spell-lock" aria-label="${unlocked ? "Magia disponível" : "Magia bloqueada"}">${unlocked ? "◆" : "🔒"}</span>
          <div>
            <strong>${escapeHtml(spell.name)}</strong>
            <small>${escapeHtml(spell.school)} • Alcance: ${escapeHtml(spell.range)} • Área: ${escapeHtml(spell.area)}</small>
            <small>${escapeHtml(spell.effect)}</small>
            <small class="spell-damage">${escapeHtml(spell.damage)}</small>
          </div>
        </div>`).join("");

      const title = spellLevel === 0 ? "Truques" : `Círculo ${spellLevel}`;
      levelsHtml += `
        <div class="spells-level ${unlocked ? "" : "locked"}">
          <div class="spells-level-header">
            <h3>${title}</h3>
            ${spellLevel > 0 ? `<span class="spell-slot-count">${unlocked ? `${slotCount} espaço${slotCount === 1 ? "" : "s"}` : `Bloqueada até o nível ${levelRequired}`}</span>` : ""}
          </div>
          <div class="spells-grid">${cards}</div>
        </div>`;
    }

    container.innerHTML = `${summary}<div class="spells-level-header"><h3>${escapeHtml(config.kind)}: ${escapeHtml(config.name)}</h3></div>${levelsHtml}`;
  }

  function updateBuildBanner() {
    const banner = document.getElementById("build-banner");
    const cls = CLASSES_DATA[state.identity.classe];
    const hasRace = Boolean(state.identity.raca);

    if (!cls && !hasRace) {
      banner.hidden = true;
      banner.textContent = "";
      return;
    }

    const parts = [];
    if (state.identity.raca) {
      parts.push(state.identity.subraca ? `${state.identity.raca} (${state.identity.subraca})` : state.identity.raca);
    }
    if (cls) {
      parts.push(`${state.identity.classe} Nv. ${state.status.nivel} (d${cls.hitDie})`);
      if (state.identity.arquetipo) parts.push(`Arquétipo: ${state.identity.arquetipo}`);
      parts.push("Atributos informados manualmente");
    } else {
      parts.push("Atributos informados manualmente");
    }

    banner.textContent = `Cálculo automático ativo: ${parts.join(" • ")}`;
    banner.hidden = false;
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.split(".");
    const last = parts.pop();
    const target = parts.reduce((acc, part) => acc[part], obj);
    target[last] = value;
  }

  function parseNumericInput(input) {
    if (input.value.trim() === "") return 0;
    const num = Number(input.value);
    return Number.isFinite(num) ? num : 0;
  }

  function populateSelectOptions() {
    const classSelect = document.getElementById("field-classe");
    for (const cls of Object.keys(CLASSES_DATA)) {
      const opt = document.createElement("option");
      opt.value = cls;
      opt.textContent = cls;
      classSelect.appendChild(opt);
    }

    const raceSelect = document.getElementById("field-raca");
    for (const race of Object.keys(RACES_DATA)) {
      const opt = document.createElement("option");
      opt.value = race;
      opt.textContent = race;
      raceSelect.appendChild(opt);
    }

    const nivelSelect = document.getElementById("field-nivel");
    for (let i = 1; i <= 20; i += 1) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = String(i);
      nivelSelect.appendChild(opt);
    }

    const armorSelect = document.getElementById("field-armadura");
    for (const armor of Object.keys(ARMOR_DATA)) {
      const opt = document.createElement("option");
      opt.value = armor;
      opt.textContent = armor;
      armorSelect.appendChild(opt);
    }

    const presetSelect = document.getElementById("inv-preset-select");
    INVENTORY_PRESETS.forEach((item, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      const dmgLabel = item.diceCount > 0 && item.diceFaces > 0
        ? ` • ${item.diceCount}d${item.diceFaces}${item.damageType ? ` ${item.damageType}` : ""}`
        : "";
      opt.textContent = `${item.name} (${item.category}${dmgLabel} • ${item.weight} kg)`;
      presetSelect.appendChild(opt);
    });

    updateArchetypeOptions();
    updateSubraceOptions();
  }

  function updateArchetypeOptions() {
    const archetypeSelect = document.getElementById("field-arquetipo");
    const archetypes = CLASS_ARCHETYPES[state.identity.classe] || [];

    archetypeSelect.innerHTML = "";
    const defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.textContent = state.identity.classe
      ? "Selecionar arquétipo..."
      : "Escolha uma classe primeiro...";
    archetypeSelect.appendChild(defaultOpt);
    archetypeSelect.disabled = !state.identity.classe;

    for (const archetype of archetypes) {
      const opt = document.createElement("option");
      opt.value = archetype;
      opt.textContent = archetype;
      archetypeSelect.appendChild(opt);
    }

    if (!archetypes.includes(state.identity.arquetipo)) {
      state.identity.arquetipo = "";
    }
    archetypeSelect.value = state.identity.arquetipo;
  }

  function updateSubraceOptions() {
    const subraceSelect = document.getElementById("field-subraca");
    const currentRace = state.identity.raca;
    const subracesObj = RACES_DATA[currentRace]?.subraces || {};
    const options = Object.keys(subracesObj);

    subraceSelect.innerHTML = "";
    const defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.textContent = !currentRace
      ? "Escolha uma raça primeiro..."
      : options.length
        ? "Selecionar sub-raça..."
        : "Esta raça não tem sub-raças";
    subraceSelect.appendChild(defaultOpt);
    subraceSelect.disabled = options.length === 0;

    for (const sub of options) {
      const opt = document.createElement("option");
      opt.value = sub;
      opt.textContent = sub;
      subraceSelect.appendChild(opt);
    }

    if (!options.includes(state.identity.subraca)) {
      state.identity.subraca = "";
    }
    subraceSelect.value = state.identity.subraca;
  }

  function buildMultiDropdown(key, items) {
    const dropdown = document.getElementById(`dropdown-${key}`);
    dropdown.innerHTML = "";
    for (const item of items) {
      const label = document.createElement("label");
      label.className = "multi-option";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = item;
      checkbox.checked = state.details[key].includes(item);

      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          if (!state.details[key].includes(item)) state.details[key].push(item);
        } else {
          state.details[key] = state.details[key].filter((v) => v !== item);
        }
        updateMultiSummary(key);
        saveState();
      });

      const span = document.createElement("span");
      span.textContent = item;
      label.append(checkbox, span);
      dropdown.appendChild(label);
    }
  }

  function updateMultiSummary(key) {
    const summary = document.getElementById(`summary-${key}`);
    const selected = state.details[key];
    if (!selected.length) {
      summary.textContent = "Selecionar...";
      summary.classList.add("empty");
    } else {
      summary.textContent = selected.join(", ");
      summary.classList.remove("empty");
    }

    const dropdown = document.getElementById(`dropdown-${key}`);
    dropdown.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = selected.includes(cb.value);
    });
  }

  function renderSavesGrid() {
    const grid = document.getElementById("saves-grid");
    grid.innerHTML = "";
    for (const attr of ATTRIBUTES_LIST) {
      const chip = document.createElement("div");
      chip.className = "save-chip";
      chip.dataset.saveKey = attr.key;
      chip.innerHTML = `
        <button type="button" class="save-roll-btn" data-roll-save="${attr.key}" title="Rolar salvaguarda de ${attr.name}">${attr.label}</button>
        <span class="save-bonus-val" data-save-bonus="${attr.key}">0</span>
        <select class="save-prof-select" data-save-prof="${attr.key}" aria-label="Proficiência em salvaguarda de ${attr.name}">
          <option value="0">—</option>
          <option value="1">Prof.</option>
        </select>
      `;
      grid.appendChild(chip);
    }
  }

  function updateSavesUI() {
    const profBonus = Number(state.status.proficiencia) || 0;
    for (const attr of ATTRIBUTES_LIST) {
      const isProf = state.saves[attr.key] === 1;
      const total = getAttrModifier(attr.key) + (isProf ? profBonus : 0);
      const chip = document.querySelector(`.save-chip[data-save-key="${attr.key}"]`);
      if (!chip) continue;
      chip.classList.toggle("proficient", isProf);
      chip.querySelector(`[data-save-bonus="${attr.key}"]`).textContent = formatSigned(total);
      chip.querySelector(`[data-save-prof="${attr.key}"]`).value = isProf ? "1" : "0";
    }
  }

  function renderSkillsTable() {
    const container = document.getElementById("skills-list");
    container.innerHTML = "";

    const d20Icon = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="12,5 18,15 6,15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
        <line x1="12" y1="2" x2="12" y2="5" stroke="currentColor" stroke-width="1.3"/>
        <line x1="21" y1="7" x2="18" y2="15" stroke="currentColor" stroke-width="1.3"/>
        <line x1="3" y1="7" x2="6" y2="15" stroke="currentColor" stroke-width="1.3"/>
        <line x1="12" y1="22" x2="18" y2="15" stroke="currentColor" stroke-width="1.3"/>
        <line x1="12" y1="22" x2="6" y2="15" stroke="currentColor" stroke-width="1.3"/>
      </svg>
    `;

    for (const skill of SKILLS_DND) {
      const row = document.createElement("div");
      row.className = "skill-row";
      row.setAttribute("role", "row");
      row.dataset.skillId = skill.id;
      row.dataset.skillName = skill.name.toLowerCase();

      row.innerHTML = `
        <button type="button" class="skill-roll-btn" data-roll-skill="${skill.id}" title="Rolar ${skill.name}">
          ${d20Icon}
        </button>
        <span class="skill-name" role="cell">${skill.name}</span>
        <span class="skill-attr" role="cell">( ${skill.attr} )</span>
        <span class="skill-bonus" role="cell" data-skill-bonus="${skill.id}">0</span>
        <select class="skill-prof-select" data-skill-prof="${skill.id}" aria-label="Proficiência em ${skill.name}">
          <option value="0">—</option>
          <option value="1">Prof.</option>
          <option value="2">Esp. 2x</option>
        </select>
        <input type="number" class="skill-input skill-other-input" data-skill-other="${skill.id}" value="0" aria-label="Outros bônus em ${skill.name}" />
      `;

      container.appendChild(row);
      updateSkillRowUI(skill.id);
    }
  }

  function updateSkillRowUI(skillId) {
    const row = document.querySelector(`.skill-row[data-skill-id="${skillId}"]`);
    if (!row) return;

    const { profMult, outros } = state.skills[skillId];
    const total = getSkillBonus(skillId);

    row.classList.remove("tier-1", "tier-2");
    if (profMult === 2) row.classList.add("tier-2");
    else if (profMult === 1) row.classList.add("tier-1");

    const bonusEl = row.querySelector(`[data-skill-bonus="${skillId}"]`);
    if (bonusEl) bonusEl.textContent = formatSigned(total);

    const profSelect = row.querySelector(`[data-skill-prof="${skillId}"]`);
    const otherInput = row.querySelector(`[data-skill-other="${skillId}"]`);
    if (profSelect) profSelect.value = String(profMult);
    if (otherInput && document.activeElement !== otherInput) otherInput.value = outros;
  }

  function updateComputedUI() {
    for (const attr of ATTRIBUTES_LIST) {
      const mod = getAttrModifier(attr.key);
      const modEl = document.querySelector(`[data-attr-mod="${attr.key}"]`);
      if (modEl) modEl.textContent = formatSigned(mod);
    }

    for (const key of ["pv", "pvTemp", "dadosVida"]) {
      const { current, max } = state.resources[key];
      const fill = document.querySelector(`[data-fill="${key}"]`);
      if (fill) {
        const pct = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0;
        fill.style.width = `${pct}%`;
      }
    }

    const effectiveDes = computeEffectiveDesForCA();
    const totalCA =
      (Number(state.defense.base) || 0) +
      effectiveDes +
      (Number(state.defense.escudo) || 0) +
      (Number(state.defense.outros) || 0);

    const caEl = document.getElementById("ca-total");
    if (caEl) caEl.textContent = totalCA;

    const desLabel = document.getElementById("ca-des-label");
    if (desLabel) {
      const armor = ARMOR_DATA[state.details.armadura];
      if (armor && armor.maxDes === 0) desLabel.textContent = "DES (0)";
      else if (armor && armor.maxDes === 2) desLabel.textContent = `DES (${formatSigned(effectiveDes)} máx +2)`;
      else desLabel.textContent = `DES (${formatSigned(effectiveDes)})`;
    }

    updateSavesUI();
    for (const skill of SKILLS_DND) {
      updateSkillRowUI(skill.id);
    }
    updateInventoryUI();
  }

  function addInventoryItem(itemData) {
    const cleanName = String(itemData.name || "").trim();
    if (!cleanName) return;

    const existing = state.inventory.items.find(
      (it) => it.name.toLowerCase() === cleanName.toLowerCase() && it.category === (itemData.category || "Equipamento")
    );
    if (existing) {
      existing.qty += Math.max(1, Number(itemData.qty) || 1);
    } else {
      state.inventory.items.push({
        id: `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        category: itemData.category || "Equipamento",
        qty: Math.max(1, Number(itemData.qty) || 1),
        weight: Math.max(0, Number(itemData.weight) || 0),
        diceCount: Math.max(0, Number(itemData.diceCount) || 0),
        diceFaces: Math.max(0, Number(itemData.diceFaces) || 0),
        damageType: String(itemData.damageType || "").trim(),
        notes: String(itemData.notes || "").trim(),
        equipped: Boolean(itemData.equipped),
      });
    }
    updateInventoryUI();
    saveState();
  }

  function formatKg(val) {
    const rounded = Math.round(val * 100) / 100;
    return Number.isInteger(rounded) ? `${rounded} kg` : `${rounded.toFixed(1).replace(".", ",")} kg`;
  }

  function updateInventoryUI() {
    // Moedas -> Total em PO
    const { pc, pp, pe, po, pl } = state.inventory.coins;
    const totalGold = (pc * 0.01) + (pp * 0.1) + (pe * 0.5) + po + (pl * 10);
    const roundedGold = Math.round(totalGold * 100) / 100;
    document.getElementById("inv-total-gold").textContent = `Total: ${String(roundedGold).replace(".", ",")} PO`;

    // Peso total e capacidade (FOR * 7.5 kg)
    const strScore = Number(state.attributes.for) || 0;
    const maxWeight = strScore * 7.5;
    const totalWeight = state.inventory.items.reduce((acc, it) => acc + it.qty * it.weight, 0);

    document.getElementById("inv-weight-text").textContent = `${formatKg(totalWeight)} / ${formatKg(maxWeight)}`;

    const fill = document.getElementById("inv-weight-fill");
    const pct = maxWeight > 0 ? Math.min(100, (totalWeight / maxWeight) * 100) : totalWeight > 0 ? 100 : 0;
    fill.style.width = `${pct}%`;
    fill.classList.remove("warn", "over");
    if ((maxWeight > 0 && totalWeight > maxWeight) || (maxWeight === 0 && totalWeight > 0)) {
      fill.classList.add("over");
    } else if (maxWeight > 0 && totalWeight >= maxWeight * 0.75) {
      fill.classList.add("warn");
    }

    const kitBtn = document.getElementById("btn-add-class-kit");
    kitBtn.hidden = !CLASS_STARTING_KITS[state.identity.classe];

    // Renderização da lista de itens com filtros
    const catFilter = document.getElementById("inv-filter-cat").value;
    const searchFilter = document.getElementById("inv-filter-search").value.trim().toLowerCase();
    const listEl = document.getElementById("inv-items-list");
    const emptyEl = document.getElementById("inv-empty-state");

    document.getElementById("inv-items-count").textContent = String(state.inventory.items.length);

    listEl.querySelectorAll(".inv-item-row").forEach((n) => n.remove());

    const visibleItems = state.inventory.items.filter((it) => {
      const catMatch = !catFilter || it.category === catFilter;
      const textMatch = !searchFilter || it.name.toLowerCase().includes(searchFilter) || it.notes.toLowerCase().includes(searchFilter);
      return catMatch && textMatch;
    });

    emptyEl.hidden = visibleItems.length > 0;

    for (const item of visibleItems) {
      const row = document.createElement("div");
      row.className = `inv-item-row${item.equipped ? " equipped" : ""}`;
      row.dataset.itemId = item.id;

      const main = document.createElement("div");
      main.className = "inv-item-main";
      const title = document.createElement("span");
      title.className = "inv-item-title";
      title.textContent = item.name;
      main.appendChild(title);
      if (item.notes) {
        const notes = document.createElement("span");
        notes.className = "inv-item-notes";
        notes.textContent = item.notes;
        main.appendChild(notes);
      }

      const badge = document.createElement("span");
      badge.className = "inv-cat-badge";
      badge.textContent = item.category;

      const metaBlock = document.createElement("div");
      metaBlock.className = "inv-item-meta";
      metaBlock.append(badge);

      const damageBlock = document.createElement("div");
      damageBlock.className = "inv-stat-block inv-damage-block";
      const damageLabel = document.createElement("span");
      damageLabel.className = "inv-stat-label";
      damageLabel.textContent = "Dano / Dados";
      damageBlock.appendChild(damageLabel);
      if (item.diceCount > 0 && item.diceFaces > 0) {
        const dmgBtn = document.createElement("button");
        dmgBtn.type = "button";
        dmgBtn.className = "inv-damage-btn";
        dmgBtn.dataset.invRoll = "1";
        dmgBtn.title = `Rolar ${item.diceCount}d${item.diceFaces}`;
        dmgBtn.textContent = `${item.diceCount}d${item.diceFaces}${item.damageType ? ` ${item.damageType}` : ""}`;
        damageBlock.appendChild(dmgBtn);
      } else {
        const noDmg = document.createElement("span");
        noDmg.className = "inv-damage-empty";
        noDmg.textContent = "—";
        damageBlock.appendChild(noDmg);
      }

      const qtyBlock = document.createElement("div");
      qtyBlock.className = "inv-stat-block inv-qty-block";
      const qtyLabel = document.createElement("span");
      qtyLabel.className = "inv-stat-label";
      qtyLabel.textContent = "Quantidade";
      const qtyCtrl = document.createElement("div");
      qtyCtrl.className = "inv-qty-ctrl";
      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.dataset.invQty = "-1";
      minusBtn.textContent = "−";
      minusBtn.setAttribute("aria-label", `Diminuir quantidade de ${item.name}`);
      const qtySpan = document.createElement("span");
      qtySpan.textContent = String(item.qty);
      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.dataset.invQty = "1";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Aumentar quantidade de ${item.name}`);
      qtyCtrl.append(minusBtn, qtySpan, plusBtn);
      qtyBlock.append(qtyLabel, qtyCtrl);

      const weightBlock = document.createElement("div");
      weightBlock.className = "inv-stat-block inv-weight-block";
      const weightLabel = document.createElement("span");
      weightLabel.className = "inv-stat-label";
      weightLabel.textContent = "Peso:";
      const weightEl = document.createElement("span");
      weightEl.className = "inv-item-weight";
      weightEl.textContent = item.qty > 1
        ? `${formatKg(item.qty * item.weight)} (${formatKg(item.weight)}/un)`
        : formatKg(item.weight);
      weightBlock.append(weightLabel, weightEl);
      metaBlock.append(weightBlock);

      const detailsBlock = document.createElement("div");
      detailsBlock.className = "inv-item-details";
      detailsBlock.append(damageBlock, qtyBlock);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "inv-del-btn";
      delBtn.dataset.invDel = "1";
      delBtn.title = "Remover item";
      delBtn.setAttribute("aria-label", `Remover ${item.name}`);
      delBtn.innerHTML = "&times;";

      row.append(main, delBtn, metaBlock, detailsBlock);
      listEl.appendChild(row);
    }
  }

  function syncAllInputsFromState() {
    const preview = document.getElementById("avatar-preview");
    const placeholder = document.getElementById("avatar-placeholder");
    const clearBtn = document.getElementById("btn-clear-avatar");
    if (state.avatar) {
      preview.src = state.avatar;
      preview.alt = state.identity.personagem ? `Retrato de ${state.identity.personagem}` : "";
      preview.hidden = false;
      placeholder.hidden = true;
      clearBtn.hidden = false;
    } else {
      preview.removeAttribute("src");
      preview.alt = "";
      preview.hidden = true;
      placeholder.hidden = false;
      clearBtn.hidden = true;
    }

    updateArchetypeOptions();
    updateSubraceOptions();

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const path = el.dataset.bind;
      const val = getByPath(state, path);
      if (document.activeElement !== el) {
        if (el.tagName === "SELECT") {
          el.value = String(val ?? "");
        } else {
          el.value = val ?? (el.type === "number" ? 0 : "");
        }
      }
    });

    updateMultiSummary("resistencias");
    updateMultiSummary("proficiencias");
    updateComputedUI();
    updateSpellsTab();
    for (const skill of SKILLS_DND) {
      const input = document.querySelector(`[data-skill-other="${skill.id}"]`);
      if (input && document.activeElement !== input) {
        input.value = String(state.skills[skill.id]?.outros || 0);
      }
      updateSkillRowUI(skill.id);
    }
    updateBuildBanner();
  }

  function rollD20Test(label, bonus) {
    const d20 = Math.floor(Math.random() * 20) + 1;
    const total = d20 + bonus;

    const toast = document.getElementById("dice-toast");
    const titleEl = document.getElementById("dice-toast-title");
    const bodyEl = document.getElementById("dice-toast-body");

    titleEl.textContent = label;
    const bonusStr = bonus >= 0 ? `+ ${bonus}` : `- ${Math.abs(bonus)}`;
    const detailText = `[1d20: ${d20}] ${bonusStr}`;
    bodyEl.innerHTML = `<span class="roll-total">${total}</span> ${detailText}`;

    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 6000);

    window.dispatchEvent(new CustomEvent("rpg:roll", { detail: { label, total, detailText } }));
  }

  function rollCustomDice(label, count, faces, damageType = "") {
    if (count <= 0 || faces <= 0) return;
    const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * faces) + 1);
    const total = rolls.reduce((a, b) => a + b, 0);

    const toast = document.getElementById("dice-toast");
    const titleEl = document.getElementById("dice-toast-title");
    const bodyEl = document.getElementById("dice-toast-body");

    titleEl.textContent = `${label} (${count}d${faces})`;
    const typeText = damageType ? ` de ${damageType}` : "";
    const detailText = `[${rolls.join(" + ")}]${typeText}`;
    bodyEl.innerHTML = `<span class="roll-total">${total}</span> ${detailText}`;

    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 6000);

    window.dispatchEvent(new CustomEvent("rpg:roll", { detail: { label: `${label} (${count}d${faces})`, total, detailText } }));
  }

  function closeAllMultiDropdowns(exceptKey = null) {
    for (const key of ["resistencias", "proficiencias"]) {
      if (key === exceptKey) continue;
      const dd = document.getElementById(`dropdown-${key}`);
      const trig = document.getElementById(`trigger-${key}`);
      if (dd) dd.hidden = true;
      if (trig) trig.setAttribute("aria-expanded", "false");
    }
  }

  function attachEventListeners() {
    document.addEventListener("input", (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.dataset.bind) {
        const path = target.dataset.bind;
        const value = target.type === "number" ? parseNumericInput(target) : target.value;
        const previousVitality = getTotalVitality(state);
        setByPath(state, path, value);

        if (path.startsWith("attributes.")) {
          const isCon = path === "attributes.con";
          applyDerivedNumbersFromStats({ updateArmorDefense: true, updateHP: isCon && Boolean(state.identity.classe) });
          syncAllInputsFromState();
        } else {
          updateComputedUI();
          if (path === "resources.pv.current" || path === "resources.pvTemp.current") {
            triggerVitalityFlash(previousVitality, getTotalVitality(state));
          }
        }
        saveState();
        return;
      }

      if (target instanceof HTMLInputElement && target.dataset.skillOther) {
        const skillId = target.dataset.skillOther;
        state.skills[skillId].outros = parseNumericInput(target);
        if (skillId === "percepcao") {
          state.defense.percepcaoPassiva = 10 + getSkillBonus("percepcao");
          syncAllInputsFromState();
        } else {
          updateSkillRowUI(skillId);
        }
        saveState();
        return;
      }
    });

    document.addEventListener("change", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement)) return;

      if (target.dataset.bind) {
        const path = target.dataset.bind;
        const isNumericSelect = path === "status.nivel" || path === "status.proficiencia";
        const val = isNumericSelect ? Number(target.value) || 0 : target.value;
        setByPath(state, path, val);

        if (path === "identity.raca") {
          updateSubraceOptions();
          // Se houver apenas 1 sub-raça padrão, seleciona automaticamente
          const subs = Object.keys(RACES_DATA[val]?.subraces || {});
          if (subs.length === 1) state.identity.subraca = subs[0];
          applyBuildCalculations();
          syncAllInputsFromState();
        } else if (path === "identity.subraca" || path === "identity.classe") {
          if (path === "identity.classe") updateArchetypeOptions();
          applyBuildCalculations();
          syncAllInputsFromState();
        } else if (path === "identity.arquetipo") {
          updateBuildBanner();
          updateSpellsTab();
        } else if (path === "status.nivel") {
          state.status.proficiencia = getProficiencyFromLevel(val);
          if (state.identity.classe || state.identity.raca) {
            // Recalcula deslocamento de Monge/Bárbaro e PV do nível
            const race = RACES_DATA[state.identity.raca];
            const subrace = race?.subraces?.[state.identity.subraca];
            let speed = subrace?.speedMeters || race?.speedMeters || (state.identity.classe ? 9 : 0);
            if (speed > 0 && state.identity.classe === "Monge" && val >= 2) {
              speed += val >= 18 ? 9 : val >= 14 ? 7.5 : val >= 10 ? 6 : val >= 6 ? 4.5 : 3;
            } else if (speed > 0 && state.identity.classe === "Bárbaro" && val >= 5) {
              speed += 3;
            }
            state.status.deslMetros = speed;
          }
          applyDerivedNumbersFromStats({ updateArmorDefense: false, updateHP: Boolean(state.identity.classe) });
          updateSpellsTab();
          syncAllInputsFromState();
        } else if (path === "details.armadura") {
          applyDerivedNumbersFromStats({ updateArmorDefense: true, updateHP: false });
          syncAllInputsFromState();
        } else if (path === "status.proficiencia") {
          applyDerivedNumbersFromStats({ updateArmorDefense: false, updateHP: false });
          syncAllInputsFromState();
        } else {
          updateComputedUI();
        }

        saveState();
        return;
      }

      if (target.dataset.saveProf) {
        const key = target.dataset.saveProf;
        state.saves[key] = target.value === "1" ? 1 : 0;
        updateSavesUI();
        saveState();
        return;
      }

      if (target.dataset.skillProf) {
        const skillId = target.dataset.skillProf;
        state.skills[skillId].profMult = Number(target.value) || 0;
        if (skillId === "percepcao") {
          state.defense.percepcaoPassiva = 10 + getSkillBonus("percepcao");
          syncAllInputsFromState();
        } else {
          updateSkillRowUI(skillId);
        }
        saveState();
        return;
      }

      if (target instanceof HTMLInputElement && target.dataset.skillOther) {
        const skillId = target.dataset.skillOther;
        state.skills[skillId].outros = parseNumericInput(target);
        if (skillId === "percepcao") {
          state.defense.percepcaoPassiva = 10 + getSkillBonus("percepcao");
        }
        syncAllInputsFromState();
        saveState();
      }
    });

    document.addEventListener(
      "blur",
      (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement && target.type === "number" && target.value.trim() === "") {
          target.value = "0";
        }
      },
      true
    );

    document.addEventListener("focusin", (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.type === "number") {
        target.select();
      }
    });

    for (const key of ["resistencias", "proficiencias"]) {
      const trigger = document.getElementById(`trigger-${key}`);
      const dropdown = document.getElementById(`dropdown-${key}`);
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = dropdown.hidden;
        closeAllMultiDropdowns(willOpen ? key : null);
        dropdown.hidden = !willOpen;
        trigger.setAttribute("aria-expanded", String(willOpen));
      });
    }

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".multi-line")) {
        closeAllMultiDropdowns();
      }
    });

    document.querySelectorAll("[data-res-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.resStep;
        const delta = Number(btn.dataset.delta);
        const resource = state.resources[key];
        if (!resource) return;
        const previousVitality = getTotalVitality(state);
        const nextCurrent = (Number(resource.current) || 0) + delta;
        resource.current = nextCurrent;
        if (key === "pv" || key === "pvTemp") {
          triggerVitalityFlash(previousVitality, getTotalVitality(state));
        }
        syncAllInputsFromState();
        saveState();
      });
    });

    const attrModeBtn = document.getElementById("btn-attr-mode");
    const hexContainer = document.getElementById("hex-container");
    attrModeBtn.addEventListener("click", () => {
      const active = hexContainer.classList.toggle("show-steppers");
      attrModeBtn.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll("[data-step-attr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const attr = btn.dataset.stepAttr;
        const delta = Number(btn.dataset.delta);
        state.attributes[attr] = (Number(state.attributes[attr]) || 0) + delta;
        applyDerivedNumbersFromStats({ updateArmorDefense: true, updateHP: attr === "con" && Boolean(state.identity.classe) });
        syncAllInputsFromState();
        saveState();
      });
    });

    document.addEventListener("click", (event) => {
      const attrBtn = event.target.closest("[data-roll-attr]");
      if (attrBtn) {
        const key = attrBtn.dataset.rollAttr;
        const meta = ATTRIBUTES_LIST.find((a) => a.key === key);
        rollD20Test(`Teste de ${meta?.name || key.toUpperCase()}`, getAttrModifier(key));
        return;
      }

      const saveBtn = event.target.closest("[data-roll-save]");
      if (saveBtn) {
        const key = saveBtn.dataset.rollSave;
        const meta = ATTRIBUTES_LIST.find((a) => a.key === key);
        const prof = state.saves[key] === 1 ? Number(state.status.proficiencia) || 0 : 0;
        rollD20Test(`Salvaguarda de ${meta?.name || key.toUpperCase()}`, getAttrModifier(key) + prof);
        return;
      }

      const skillBtn = event.target.closest("[data-roll-skill]");
      if (skillBtn) {
        const skillId = skillBtn.dataset.rollSkill;
        const meta = SKILLS_DND.find((s) => s.id === skillId);
        if (!meta) return;
        rollD20Test(`${meta.name} (${meta.attr})`, getSkillBonus(skillId));
      }
    });

    const filterInput = document.getElementById("skills-filter");
    filterInput.addEventListener("input", () => {
      const q = filterInput.value.trim().toLowerCase();
      document.querySelectorAll(".skill-row").forEach((row) => {
        const match = !q || row.dataset.skillName.includes(q);
        row.classList.toggle("hidden-row", !match);
      });
    });

    const sheetCard = document.getElementById("sheet-card");
    document.querySelectorAll(".tab-btn").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        sheetCard.dataset.activeTab = tab.dataset.tab;
      });
    });

    let avatarUploadId = 0;

    async function handleAvatarFile(file) {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showAvatarUploadError("Selecione um arquivo de imagem.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        showAvatarUploadError("A imagem deve ter no máximo 10 MB.");
        return;
      }

      const uploadId = ++avatarUploadId;
      const avatarDropzone = document.getElementById("avatar-dropzone");
      avatarDropzone?.setAttribute("aria-busy", "true");

      try {
        const imageUrl = URL.createObjectURL(file);
        let secureUrl;
        try {
          const img = new Image();
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error("O navegador não conseguiu abrir essa imagem."));
            img.src = imageUrl;
          });

          const maxSize = 512;
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Não foi possível preparar a imagem para envio.");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const webpBlob = await new Promise((resolve, reject) => {
            canvas.toBlob(
              (blob) => blob ? resolve(blob) : reject(new Error("Não foi possível converter a imagem.")),
              "image/webp",
              0.85
            );
          });
          const formData = new FormData();
          formData.append("file", webpBlob, "avatar.webp");
          formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

          const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
            { method: "POST", body: formData }
          );
          const result = await response.json();
          if (!response.ok) {
            throw new Error(result.error?.message || `Cloudinary respondeu com status ${response.status}.`);
          }
          if (!isCloudinaryAvatar(result.secure_url)) {
            throw new Error("O Cloudinary não retornou uma URL segura de imagem.");
          }
          secureUrl = result.secure_url;
        } finally {
          URL.revokeObjectURL(imageUrl);
        }

        if (uploadId !== avatarUploadId) return;
        state.avatar = secureUrl;
        syncAllInputsFromState();
        saveState();
      } catch (error) {
        if (uploadId !== avatarUploadId) return;
        console.error("Erro ao enviar avatar para o Cloudinary:", error);
        showAvatarUploadError(
          `Não foi possível enviar a imagem: ${error?.message || error}. Verifique se o preset "${CLOUDINARY_UPLOAD_PRESET}" está configurado como unsigned no Cloudinary.`
        );
      } finally {
        if (uploadId === avatarUploadId) avatarDropzone?.removeAttribute("aria-busy");
      }
    }

    function showAvatarUploadError(message) {
      const errorBox = document.getElementById(IS_MASTER_MODE ? "dm-error-banner" : "mp-error-banner");
      if (errorBox) {
        errorBox.textContent = message;
        errorBox.hidden = false;
      } else {
        window.alert(message);
      }
    }

    const avatarInput = document.getElementById("input-avatar");
    const avatarDropzone = document.getElementById("avatar-dropzone");

    avatarInput.addEventListener("change", () => {
      const file = avatarInput.files?.[0];
      handleAvatarFile(file).catch((error) => {
        console.error("Erro inesperado ao processar avatar:", error);
        showAvatarUploadError(`Não foi possível processar a imagem: ${error?.message || error}`);
      });
      avatarInput.value = "";
    });

    avatarDropzone.addEventListener("dragover", (event) => {
      event.preventDefault();
      avatarDropzone.classList.add("drag-over");
    });

    avatarDropzone.addEventListener("dragleave", () => {
      avatarDropzone.classList.remove("drag-over");
    });

    avatarDropzone.addEventListener("drop", (event) => {
      event.preventDefault();
      avatarDropzone.classList.remove("drag-over");
      const file = event.dataTransfer?.files?.[0];
      handleAvatarFile(file).catch((error) => {
        console.error("Erro inesperado ao processar avatar:", error);
        showAvatarUploadError(`Não foi possível processar a imagem: ${error?.message || error}`);
      });
    });

    const clearAvatarBtn = document.getElementById("btn-clear-avatar");
    if (clearAvatarBtn) {
      clearAvatarBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        avatarUploadId += 1;
        avatarDropzone?.removeAttribute("aria-busy");
        state.avatar = "";
        syncAllInputsFromState();
        saveState();
      });
    }

    const resetBtn = document.getElementById("btn-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (!confirm("Zerar todos os valores da ficha?")) return;
        state = createDefaultState();
        syncAllInputsFromState();
        saveState();
      });
    }

    document.getElementById("dice-toast-close").addEventListener("click", () => {
      document.getElementById("dice-toast").hidden = true;
    });

    window.addEventListener("rpg:remote-roll", (event) => {
      const roll = event.detail || {};
      const toast = document.getElementById("dice-toast");
      const titleEl = document.getElementById("dice-toast-title");
      const bodyEl = document.getElementById("dice-toast-body");
      if (!toast || !titleEl || !bodyEl) return;

      titleEl.textContent = `${roll.author || "Jogador"} • ${roll.label || "Rolagem"}`;
      bodyEl.textContent = `${roll.total ?? "—"} ${roll.detailText || ""}`.trim();
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.hidden = true;
      }, 6000);
    });

    // Eventos do Inventário
    document.getElementById("btn-add-preset").addEventListener("click", () => {
      const sel = document.getElementById("inv-preset-select");
      if (sel.value === "") return;
      const preset = INVENTORY_PRESETS[Number(sel.value)];
      if (!preset) return;
      addInventoryItem({ ...preset, qty: 1 });
      sel.value = "";
    });

    document.getElementById("inv-custom-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const nameEl = document.getElementById("inv-item-name");
      const catEl = document.getElementById("inv-item-cat");
      const qtyEl = document.getElementById("inv-item-qty");
      const weightEl = document.getElementById("inv-item-weight");
      const diceCountEl = document.getElementById("inv-item-dice-count");
      const diceFacesEl = document.getElementById("inv-item-dice-faces");
      const damageTypeEl = document.getElementById("inv-item-damage-type");
      const notesEl = document.getElementById("inv-item-notes");

      addInventoryItem({
        name: nameEl.value,
        category: catEl.value,
        qty: Number(qtyEl.value) || 1,
        weight: Number(weightEl.value) || 0,
        diceCount: Number(diceCountEl.value) || 0,
        diceFaces: Number(diceFacesEl.value) || 0,
        damageType: damageTypeEl.value,
        notes: notesEl.value,
      });

      nameEl.value = "";
      qtyEl.value = "1";
      weightEl.value = "0";
      diceCountEl.value = "0";
      diceFacesEl.value = "0";
      damageTypeEl.value = "";
      notesEl.value = "";
    });

    document.getElementById("btn-add-class-kit").addEventListener("click", () => {
      const kitNames = CLASS_STARTING_KITS[state.identity.classe];
      if (!kitNames) return;
      for (const itemName of kitNames) {
        const preset = INVENTORY_PRESETS.find((p) => p.name === itemName);
        if (preset) addInventoryItem({ ...preset, qty: 1 });
      }
    });

    document.getElementById("inv-filter-cat").addEventListener("change", updateInventoryUI);
    document.getElementById("inv-filter-search").addEventListener("input", updateInventoryUI);

    document.getElementById("inv-items-list").addEventListener("click", (event) => {
      const row = event.target.closest(".inv-item-row");
      if (!row) return;
      const itemId = row.dataset.itemId;
      const idx = state.inventory.items.findIndex((it) => it.id === itemId);
      if (idx === -1) return;

      const qtyBtn = event.target.closest("[data-inv-qty]");
      if (qtyBtn) {
        const delta = Number(qtyBtn.dataset.invQty);
        const nextQty = state.inventory.items[idx].qty + delta;
        if (nextQty <= 0) state.inventory.items.splice(idx, 1);
        else state.inventory.items[idx].qty = nextQty;
        updateInventoryUI();
        saveState();
        return;
      }

      if (event.target.closest("[data-inv-roll]")) {
        const it = state.inventory.items[idx];
        rollCustomDice(it.name, it.diceCount, it.diceFaces, it.damageType);
        return;
      }

      if (event.target.closest("[data-inv-del]")) {
        state.inventory.items.splice(idx, 1);
        updateInventoryUI();
        saveState();
      }
    });
  }

  window.rpgSheet = {
    getState: () => structuredClone(state),
    getCloudPayload: () => {
      const payload = structuredClone(state);
      if (payload.avatar && !isCloudinaryAvatar(payload.avatar)) delete payload.avatar;
      return payload;
    },
    createEmptyState: () => createDefaultState(),
    applyRemoteState: (remoteData, { flashVitality = false } = {}) => {
      const remote = remoteData || {};
      const previousVitality = getTotalVitality(state);
      const avatar = Object.prototype.hasOwnProperty.call(remote, "avatar") ? remote.avatar : state.avatar;
      state = mergeState(createDefaultState(), { ...remote, avatar });
      if (flashVitality) triggerVitalityFlash(previousVitality, getTotalVitality(state));
      syncAllInputsFromState();
      saveState(false);
    },
    setState: (partial) => {
      state = mergeState(state, partial);
      syncAllInputsFromState();
      saveState(true);
    },
    reset: () => {
      state = createDefaultState();
      syncAllInputsFromState();
      saveState(true);
    },
  };

  populateSelectOptions();
  buildMultiDropdown("resistencias", RESISTANCES_DND);
  buildMultiDropdown("proficiencias", PROFICIENCIES_DND);
  renderSavesGrid();
  renderSkillsTable();
  attachEventListeners();
  syncAllInputsFromState();
})();
