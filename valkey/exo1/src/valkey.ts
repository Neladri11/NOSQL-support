import { GlideClient } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

try {
  // String : compteur de vues.
  console.log("Vues :", await valkey.incr("product:1:views"));

  // Hash : session utilisateur.
  await valkey.hset("session:1", { userId: "user:1", status: "active" });
  console.log("Session :", await valkey.hgetall("session:1"));

  // List : 20 derniers produits consultés.
  await valkey.lpush("user:1:recent", ["product:1", "product:2"]);
  await valkey.ltrim("user:1:recent", 0, 19);
  console.log("Produits récents :", await valkey.lrange("user:1:recent", 0, -1));

  // Set : utilisateurs connectés.
  await valkey.sadd("users:online", ["user:1"]);
  console.log("Utilisateur connecté :", await valkey.sismember("users:online", "user:1"));

  // Sorted Set : classement des vues.
  await valkey.zincrby("products:views", 1, "product:1");
  await valkey.zincrby("products:views", 2, "product:2");
  console.log("Classement :", await valkey.zrange("products:views", { start: 0, end: -1 }, { reverse: true }));

  // String JSON : fiche produit en cache.
  await valkey.set("product:1:cache", JSON.stringify({ id: "product:1", name: "Clavier", price: 129 }));
  console.log("Produit en cache :", await valkey.get("product:1:cache"));
} finally {
  valkey.close();
}