// Import RabbitMQ library
import amqp from "amqplib";
import { logger } from "../utils/logger.js";


// These variables will store connection and channel
let connection = null;
let channel = null;


// Name of the exchange (like a central message router)
const EXCHANGE_NAME = "microservice_events";


// Function to connect to RabbitMQ
export const connectRabbitMQ = async () => {
  try {

    // ✅ STEP 1: Check if already connected
    // If channel already exists, reuse it (no need to reconnect)
    if (channel) return channel;

    // ✅ STEP 2: Create connection to RabbitMQ server
    // It uses URL from .env file (example: amqp://localhost)
    connection = await amqp.connect(process.env.RABBITMQ_URL);

    // ✅ STEP 3: Create a channel
    // Channel is like a communication line inside connection
    channel = await connection.createChannel();

    // ✅ STEP 4: Create (or check) exchange
    await channel.assertExchange(EXCHANGE_NAME, "topic", {
      durable: false, 
    });

    /*
      🔹 EXPLANATION:
      - Exchange = message router
      - "topic" = allows routing using keys (like user.created, order.paid)
      - durable: false = exchange will NOT survive server restart
    */

    // ✅ STEP 5: Log success message
    logger.info("Connected to RabbitMQ");

    // ✅ STEP 6: Return channel so other functions can use it
    return channel;

  } catch (error) {

    // ❌ If any error happens, log it
    logger.error("Error connecting to RabbitMQ", error);

    // ❌ Throw error so caller knows something failed
    throw error;
  }
};


// Export channel and exchange name for use in other files
export { channel, EXCHANGE_NAME };