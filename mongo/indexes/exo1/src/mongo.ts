import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

try {
  await client.connect();

  const products = client.db("marketplace").collection("products");
  const filter = { "categories.id": "accessories" };
  await products.createIndex({ "categories.id": 1 });

  console.log(await products.find(filter).toArray());
  console.dir(await products.find(filter).explain("executionStats"), { depth: null });
} finally {
  await client.close();
}