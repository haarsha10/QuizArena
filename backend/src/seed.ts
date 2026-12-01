import "dotenv/config";
import mongoose from "mongoose";
import { Question } from "./models";

type Fact = [string, string[], number, string];
const facts: Record<string, Fact[]> = {
  "Minecraft": [
    ["Which block is required to craft a Nether portal frame?", ["Obsidian", "Bedrock", "Coal block", "Mossy stone"], 0, "Nether portals are constructed with obsidian."],
    ["What is the hostile explosive mob commonly called a creeper?", ["A green mob that detonates near players", "A flying aquatic mob", "A merchant", "An iron guardian"], 0, "Creepers silently approach and explode."],
    ["Which dimension contains Endermen and the Ender Dragon?", ["The End", "The Nether", "The Overworld", "The Deep Dark"], 0, "The End is the final boss dimension."],
    ["What item is used to tame a wild wolf?", ["Bone", "Feather", "String", "Leather"], 0, "Bones tame and can breed wolves."],
    ["Which ore usually appears as redstone-powered wires?", ["Redstone ore", "Emerald ore", "Lapis ore", "Copper ore"], 0, "Redstone dust transmits redstone power."],
    ["What does a crafting table provide?", ["A 3x3 crafting grid", "Unlimited blocks", "Automatic farming", "Fast travel"], 0, "The crafting table expands recipes to a 3x3 grid."],
    ["Which enchantment improves underwater mining speed?", ["Aqua Affinity", "Smite", "Loyalty", "Punch"], 0, "Aqua Affinity removes underwater mining penalties."],
    ["What boss is found in the Nether fortress?", ["Wither", "Ender Dragon", "Warden", "Elder Guardian"], 0, "The Wither is a player-summoned Nether boss."],
    ["Which crop requires water to grow efficiently?", ["Wheat", "Cactus", "Sugar cane", "Nether wart"], 0, "Wheat grows on hydrated farmland."],
    ["What are villagers able to do with emeralds?", ["Trade items", "Mine stone", "Fly", "Spawn dragons"], 0, "Emeralds are the currency used in villager trading."]
  ],
  "GTA V / GTA Series": [
    ["What is the name of GTA V's largest city?", ["Los Santos", "Liberty City", "Vice City", "San Fierro"], 0, "GTA V is set in Los Santos and Blaine County."],
    ["Which GTA V protagonist is a retired bank robber?", ["Michael De Santa", "Trevor Philips", "Franklin Clinton", "Lamar Davis"], 0, "Michael is a former professional robber living under witness protection."],
    ["What is the name of GTA V's military aircraft?", ["P-996 LAZER", "Hydra", "Banshee", "Cargobob"], 0, "The P-996 LAZER is a military jet."],
    ["Which in-game website allows buying GTA V stocks?", ["BAWSAQ or LCN", "Rockstar Newswire", "iFruit", "Lifeinvader"], 0, "GTA V uses the LCN and BAWSAQ stock exchanges."],
    ["Which protagonist is known for hot-headed behavior?", ["Trevor Philips", "Michael De Santa", "Franklin Clinton", "Niko Bellic"], 0, "Trevor is the most unpredictable protagonist."],
    ["What is Franklin's initial occupation?", ["Repossession agent", "Taxi driver", "Pilot", "Police officer"], 0, "Franklin starts at a luxury repossession dealership."],
    ["Which city inspired Liberty City?", ["New York City", "Miami", "Los Angeles", "Las Vegas"], 0, "Liberty City is based on New York City."],
    ["What is GTA: Vice City's setting inspired by?", ["1980s Miami", "Modern Los Angeles", "London", "San Francisco"], 0, "Vice City has an 1980s Miami-inspired setting."],
    ["Which GTA protagonist searches for revenge in Liberty City?", ["Niko Bellic", "Tommy Vercetti", "Carl Johnson", "Claude"], 0, "Niko arrives in Liberty City seeking a better life and answers."],
    ["What feature lets GTA V protagonists switch characters?", ["Character switching", "Quick-time missions", "Heist setup", "Wanted exchange"], 0, "Character switching lets players move between all three protagonists."]
  ],
  "PUBG / BGMI": [
    ["What is the standard objective in classic battle royale?", ["Be the last player or team standing", "Capture every flag", "Collect vehicles", "Complete only delivery missions"], 0, "The last surviving team or player wins."],
    ["What does the blue zone do?", ["Deals damage outside the safe area", "Restores health", "Marks enemies", "Increases recoil"], 0, "The blue zone closes in and damages players outside it."],
    ["Which PUBG map is a snowy 8x8 island?", ["Vikendi", "Miramar", "Sanhok", "Karakin"], 0, "Vikendi is the original snowy battleground."],
    ["What is used to parachute during match entry?", ["The player's parachute", "A flare gun", "A drone", "A rappel rope"], 0, "Players begin by parachuting from the aircraft."],
    ["Which weapon class is the M416?", ["Assault rifle", "Sniper rifle", "Shotgun", "Pistol"], 0, "The M416 is a 5.56 assault rifle."],
    ["What does a ghillie suit provide?", ["Camouflage", "Extra armor", "A faster vehicle", "Unlimited ammo"], 0, "A ghillie suit reduces visual visibility in suitable terrain."],
    ["Which item restores health over time?", ["Med kit", "Smoke grenade", "Vest", "Helmet"], 0, "A med kit restores a large amount of health."],
    ["What does PUBG call the aircraft-drop area supply crate?", ["Airdrop", "Safe crate", "Supply vault", "Loot cache"], 0, "Airdrops provide high-tier supplies."],
    ["Which map is known for a desert environment?", ["Miramar", "Erangel", "Sanhok", "Livik"], 0, "Miramar is a large desert map."],
    ["What is 'kyng' often an alternate typing of in gaming slang?", ["king", "kingpin", "key", "kill"], 0, "It is a stylized spelling of 'king', though not an official term."]
  ],
  "Fortnite": [
    ["What building material can be gathered from trees?", ["Wood", "Brick", "Metal", "Glass"], 0, "Wood is harvested from trees and wooden objects."],
    ["What is the goal of a typical Battle Royale match?", ["Be the last player or team alive", "Build every landmark", "Collect all emotes", "Win a race"], 0, "Fortnite Battle Royale focuses on surviving until victory."],
    ["What is a V-Bucks use in Fortnite?", ["Purchasing cosmetic items", "Increasing weapon damage", "Granting invulnerability", "Saving teammates"], 0, "V-Bucks are the game's premium currency."],
    ["Which item re-enables fall safety after jumping?", ["Glider", "Shield potion", "Harvesting tool", "Launch pad"], 0, "The glider deploys to control descent."],
    ["What happens when a player eliminates another?", ["They earn eliminations credit", "They lose a building slot", "They immediately win", "They lose all weapons"], 0, "Eliminations add to the match statistics."],
    ["Which feature lets players build structures quickly?", ["Building mode", "Storm sprint", "Drop shield", "Mythic trade"], 0, "Building is central to Fortnite's combat."],
    ["What storm mechanic limits the battlefield?", ["The shrinking Storm", "The fuel meter", "The crafting circle", "The loot radar"], 0, "The Storm forces players into smaller safe areas."],
    ["What is a Victory Royale?", ["Winning a Battle Royale match", "Finishing a quest", "Buying a skin", "Entering Creative"], 0, "A Victory Royale is awarded to the final survivor."],
    ["Which mode allows player-created maps and experiences?", ["Fortnite Creative", "Save the World", "Arena", "Party Royale"], 0, "Creative provides islands and tools for user-made experiences."],
    ["What is a Battle Pass?", ["Seasonal reward progression track", "Permanent weapon", "Loading screen editor", "Matchmaking rank"], 0, "The Battle Pass unlocks cosmetic and other rewards."]
  ],
  "Valorant": [
    ["Which role specializes in deploying smokes and utility?", ["Controller", "Duelist", "Initiator", "Sentinel"], 0, "Controllers use area-denial and vision utility."],
    ["What objective do attackers complete in the standard mode?", ["Plant the Spike", "Destroy both reactors", "Capture a hill", "Escort a drone"], 0, "Attackers attempt to plant and protect the Spike."],
    ["Which agent is an Initiator?", ["Sova", "Brimstone", "Sage", "Cypher"], 0, "Sova specializes in reconnaissance and initiating fights."],
    ["What happens if the Spike is detonated?", ["The attackers win", "The defenders win", "The round restarts", "Both sides lose"], 0, "A successful Spike detonation wins the round for attackers."],
    ["Which agent uses a wall of ice?", ["Sage", "Jett", "Raze", "Reyna"], 0, "Sage's Barrier Orb creates a large ice wall."],
    ["What is the main premium weapon known for a one-shot headshot?", ["Operator", "Ghost", "Spectre", "Frenzy"], 0, "The Operator is a high-powered sniper rifle."],
    ["How does economy mainly improve?", ["Earn credits by round results and kills", "Purchase at every respawn", "Complete XP challenges", "Win aim practice"], 0, "Round wins, losses, plants, and kills affect credit income."],
    ["Which role commonly repairs the team through healing?", ["Sentinel", "Duelist", "Controller", "Initiator"], 0, "Sage and other Sentinel characters provide protection and recovery."],
    ["What is crosshair place primarily used for?", ["Aiming at common head-height angles", "Changing agent", "Activating abilities", "Shopping"], 0, "Good crosshair placement reduces aiming adjustments."],
    ["What is the best defensive role against map flanks?", ["Sentinel", "Duelist", "Initiator", "Controller"], 0, "Sentinels can protect flanks and lock down areas."]
  ],
  "Free Fire": [
    ["What is the standard Battle Royale objective?", ["Survive until the last player or team remains", "Destroy all vehicles", "Collect three letters", "Capture towers"], 0, "Free Fire players compete to be the last survivor."],
    ["What is the safe zone's purpose?", ["It restricts the playable area", "It grants unlimited ammo", "It hides the player", "It stops aiming"], 0, "The safe zone shrinks to force encounters."],
    ["Which character ability system is central to Free Fire?", ["Character skills", "Weapon blueprints", "Kart parts", "Fishing levels"], 0, "Characters have passive or active abilities."],
    ["What item restores health in Free Fire?", ["Medkit", "Airdrop coin", "Gloo wall", "Vest"], 0, "Medkits restore player health."],
    ["What does a Gloo Wall provide?", ["Temporary cover", "Health regeneration", "A drone", "Unlimited ammunition"], 0, "Gloo Walls create instant defensive cover."],
    ["What is a pet in Free Fire?", ["A companion with abilities", "A vehicle", "A weapon skin", "A lobby map"], 0, "Pets support the player with special abilities."],
    ["Which currency is used for premium purchases?", ["Diamonds", "Coins", "Gold bars", "Tokens"], 0, "Diamonds are Free Fire's premium currency."],
    ["What does headgear protect?", ["The head area", "Movement speed", "Jump height", "Map visibility"], 0, "Helmets reduce damage taken to the head."],
    ["What are rank points used for?", ["Ranking progression", "Buying groceries", "Renaming characters", "Crafting medkits"], 0, "Ranked play uses a points and tier system."],
    ["Which action returns to a safe revived position in squad mode?", ["Revival by a teammate", "Respawning at spawn", "Using a gloo wall", "Purchasing diamonds"], 0, "Squadmates can revive fallen players."]
  ],
  "Roblox": [
    ["What language is primarily used for Roblox scripting?", ["Luau", "Python", "Java", "Swift"], 0, "Roblox uses Luau, a Lua-derived scripting language."],
    ["What is the in-game currency on Roblox?", ["Robux", "Coins", "Tickets", "Credits"], 0, "Robux are the platform's premium currency."],
    ["What does the Roblox Studio tool do?", ["Creates games and experiences", "Streams live video", "Edits profile photos", "Only plays games"], 0, "Roblox Studio is for developing experiences."],
    ["What is an experience on Roblox?", ["A game or interactive world", "A real-life event", "A private message", "A payment method"], 0, "Roblox calls games experiences."],
    ["What object represents a visible 3D part?", ["BasePart", "GuiButton", "ServerScript", "UserId"], 0, "BasePart is the base for 3D objects."],
    ["What system controls server-side game logic?", ["Scripts", "Avatar thumbnails", "Badges only", "Chat bubbles"], 0, "Scripts run code for experiences."],
    ["What are badges in Roblox experiences?", ["Achievements awarded by game creators", "Paid avatars", "Ranked matchmaps", "Server regions"], 0, "Badges recognize in-experience accomplishments."],
    ["What is a Roblox group?", ["A community organization", "An individual avatar", "A private server only", "A graphics setting"], 0, "Groups organize communities and experience teams."],
    ["What does a DataStore usually save?", ["Persistent player data", "Temporary textures", "Chat spam", "Gamepad buttons"], 0, "DataStores provide persistent saved data."],
    ["What is moderation primarily for?", ["Keeping experiences safe", "Increasing Robux", "Creating lighting", "Spawning models"], 0, "Moderation systems and rules keep the platform safe."]
  ],
  "Gaming Universe": [
    ["Which company created the PlayStation brand?", ["Sony", "Microsoft", "Nintendo", "Valve"], 0, "Sony introduced the PlayStation brand."],
    ["What is Xbox's launch title known for a green-armored hero?", ["Halo", "Gears", "Forza", "Fable"], 0, "Halo: Combat Evolved launched with the original Xbox."],
    ["Which Nintendo character rides Yoshi?", ["Mario", "Link", "Kirby", "Samus"], 0, "Mario rides Yoshi in many Nintendo games."],
    ["Which platform is primarily associated with Steam?", ["PC", "PlayStation", "Xbox", "Nintendo Switch"], 0, "Steam is a major PC game distribution platform."],
    ["Which franchise features Master Chief?", ["Halo", "Titanfall", "Doom", "Metro"], 0, "Master Chief is the lead hero of Halo."],
    ["Which character carries a Hylian shield?", ["Link", "Crash", "Sonic", "Cloud"], 0, "Link is the hero of The Legend of Zelda."],
    ["What is a common first-person PC accessory?", ["Gaming mouse", "Dance mat", "Car wheel", "Arcade stick"], 0, "A gaming mouse is common for PC FPS games."],
    ["Which studio created The Witcher 3?", ["CD Projekt", "Ubisoft", "EA", "Bethesda"], 0, "CD Projekt developed The Witcher 3."],
    ["Which game popularized the battle royale genre for mainstream audiences?", ["PUBG", "Pong", "Tetris", "Pac-Man"], 0, "PUBG was a major factor in battle royale popularity."],
    ["What is esports?", ["Organized competitive video gaming", "Game repair", "A console model", "A game engine"], 0, "Esports refers to organized competitive gaming."]
  ]
};

const difficulties = ["Easy", "Moderate", "Difficult"] as const;

export async function seedQuestions() {
  const questions = [];
  for (const [category, categoryFacts] of Object.entries(facts)) {
    for (const difficulty of difficulties) {
      for (let i = 0; i < categoryFacts.length; i++) {
        const [question, options, correctAnswer, explanation] = categoryFacts[i];
        const levelNote = difficulty === "Easy"
          ? "Basic knowledge:"
          : difficulty === "Moderate"
            ? "Applied knowledge:"
            : "Expert knowledge:";
        questions.push({
          category,
          difficulty,
          question: `${levelNote} ${question}`,
          options,
          correctAnswer,
          explanation
        });
      }
    }
  }
  const existing = await Question.find({}, "category difficulty question").lean();
  const existingKeys = new Set(existing.map(question =>
    [question.category, question.difficulty, question.question].join("\0")
  ));
  const missing = questions.filter(question => {
    const key = [question.category, question.difficulty, question.question].join("\0");
    if (existingKeys.has(key)) return false;
    existingKeys.add(key);
    return true;
  });
  if (missing.length) await Question.insertMany(missing);
  console.log(`Added ${missing.length} missing questions`);
  return missing.length;
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI || "");
  try {
    await seedQuestions();
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error(error);
    process.exit(1);
  });
}
