// Import connection function, shared channel, and exchange name
import { connectRabbitMQ, channel, EXCHANGE_NAME } from "./rabbitMqConifig.js";

import { logger } from "../utils/logger.js";



// PUBLISH EVENT (Sender)
export const publishEvent = async (routingKey, message) => {
  try {

    // STEP 1: Get existing channel
    let ch = channel;

    // STEP 2: If no channel, connect to RabbitMQ
    if (!ch) {
      ch = await connectRabbitMQ();
    }

    // STEP 3: Publish message to exchange
    ch.publish(
      EXCHANGE_NAME,                     // Exchange name (message router)
      routingKey,                        // Routing key (like address)
      Buffer.from(JSON.stringify(message)) // Convert JS object → Buffer
    );

    /*
      🔹 What happens here:
      - Message goes to exchange
      - Exchange checks routingKey
      - Sends message to matching queues
    */

    // STEP 4: Log success
    logger.info(`Event published: ${routingKey}`);

  } catch (error) {

    // If error happens, log it
    logger.error("Error publishing event", error);
  }
};




// CONSUME EVENT (Receiver)
export const consumeEvent = async (routingKey, callback) => {
  try {

    // STEP 1: Get existing channel
    let ch = channel;

    // STEP 2: Connect if not already connected
    if (!ch) {
      ch = await connectRabbitMQ();
    }

    // STEP 3: Create a queue
    const q = await ch.assertQueue("", { exclusive: true });

    /*
      🔹 Explanation:
      - "" → RabbitMQ auto-generates queue name
      - exclusive: true →
          ✔ Only this consumer can use it
          ✔ Auto-deletes when connection closes
    */

    // STEP 4: Bind queue to exchange using routing key
    await ch.bindQueue(q.queue, EXCHANGE_NAME, routingKey);

    /*
      🔹 Meaning:
      - "Send messages with this routingKey to this queue"
    */

    // STEP 5: Start consuming messages
    ch.consume(q.queue, (msg) => {

      // STEP 6: Check if message exists
      if (msg !== null) {

        // STEP 7: Convert buffer → JSON object
        const content = JSON.parse(msg.content.toString());

        // STEP 8: Execute your custom logic
        callback(content);

        // STEP 9: Acknowledge message
        ch.ack(msg);

        /*
          🔹 IMPORTANT:
          - Tells RabbitMQ → "Message processed successfully"
          - If not called → message stays in queue
        */
      }
    });

    // STEP 10: Log listening info
    logger.info(`Listening to events: ${routingKey}`);

  } catch (error) {

    // Handle error
    logger.error("Error consuming event", error);
  }
};