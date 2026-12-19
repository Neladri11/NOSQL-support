import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

try {
  await client.connect();

  const products = client.db("marketplace").collection("products");
  const filter = { name: "Laptop Pro 14" };

  // La mauvaise requête produit { _id: "product-1", stock: { quantity: 8 } }.
  const update = await products.updateOne(filter, { $set: { "stock.quantity": 8 } });
  if (update.matchedCount === 0) {
    throw new Error("Produit Laptop Pro 14 introuvable");
  }

  console.log(await products.findOne(filter));
} finally {
  await client.close();
}