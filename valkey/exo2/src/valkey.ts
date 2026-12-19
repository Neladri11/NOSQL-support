import { GlideClient, GlideClientConfiguration } from "@valkey/valkey-glide";

const addresses = [{ host: process.env.VALKEY_HOST!, port: 6379 }];
let received!: () => void;
const messageReceived = new Promise<void>((resolve) => {
  received = resolve;
});

const subscriber = await GlideClient.createClient({
  addresses,
  pubsubSubscriptions: {
    channelsAndPatterns: {
      [GlideClientConfiguration.PubSubChannelModes.Exact]: new Set(["notifications"]),
    },
    callback: (message) => {
      console.log(message.channel);
      console.log(message.message);
      received();
    },
  },
});

try {
  const publisher = await GlideClient.createClient({ addresses });
  try {
    if (await publisher.publish("hello", "notifications") === 0) {
      throw new Error("Aucun abonné au canal notifications");
    }
    await messageReceived;
  } finally {
    publisher.close();
  }
} finally {
  subscriber.close();
}