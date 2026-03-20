import amqp from "amqplib";
import { logger } from "../utils/logger.js";

let connection = null;
let channel = null;

const EXCHANGE_NAME = "microservice_events";

export const connectRabbitMQ = async () => {
  try {
    if (channel) return channel; 

    connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();

    await channel.assertExchange(EXCHANGE_NAME, "topic", {
      durable: false,
    });

    logger.info("Connected to RabbitMQ");

    return channel;
  } catch (error) {
    logger.error("Error connecting to RabbitMQ", error);
    throw error;
  }
};

export { channel, EXCHANGE_NAME };