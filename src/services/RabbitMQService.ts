import amqp, { Message } from 'amqplib';

type AMQPConnection = any;
type AMQPChannel = any;

class RabbitMQService {
  private connection: AMQPConnection | null = null;
  private channel: AMQPChannel | null = null;
  private rabbitmqUrl: string;
  private isConnected: boolean = false;

  constructor(rabbitmqUrl: string = 'amqp://guest:guest@localhost:5672') {
    this.rabbitmqUrl = rabbitmqUrl;
  }

  /**
   * Conectar a RabbitMQ
   */
  async connect(): Promise<void> {
    try {
      console.log('🐰 Conectando a RabbitMQ...');
      this.connection = await amqp.connect(this.rabbitmqUrl);
      this.channel = await this.connection.createChannel();
      this.isConnected = true;

      // Configurar handlers para desconexión
      this.connection.on('error', (err: Error) => {
        console.error('❌ Error en conexión RabbitMQ:', err);
        this.isConnected = false;
      });

      this.connection.on('close', () => {
        console.warn('⚠️  Conexión RabbitMQ cerrada');
        this.isConnected = false;
      });

      console.log('✅ Conectado a RabbitMQ');
    } catch (error) {
      console.error('❌ Error conectando a RabbitMQ:', error);
      throw error;
    }
  }

  /**
   * Declarar un exchange fanout (para broadcast)
   */
  async declareFanoutExchange(exchangeName: string): Promise<void> {
    if (!this.channel) throw new Error('Canal RabbitMQ no inicializado');
    await this.channel.assertExchange(exchangeName, 'fanout', { durable: true });
  }

  /**
   * Declarar un exchange direct (para mensajes dirigidos)
   */
  async declareDirectExchange(exchangeName: string): Promise<void> {
    if (!this.channel) throw new Error('Canal RabbitMQ no inicializado');
    await this.channel.assertExchange(exchangeName, 'direct', { durable: true });
  }

  /**
   * Declarar una queue
   */
  async declareQueue(queueName: string, options: any = {}): Promise<void> {
    if (!this.channel) throw new Error('Canal RabbitMQ no inicializado');
    await this.channel.assertQueue(queueName, { durable: true, ...options });
  }

  /**
   * Hacer binding entre exchange y queue
   */
  async bindQueue(
    queueName: string,
    exchangeName: string,
    routingKey: string = ''
  ): Promise<void> {
    if (!this.channel) throw new Error('Canal RabbitMQ no inicializado');
    await this.channel.bindQueue(queueName, exchangeName, routingKey);
  }

  /**
   * Escuchar mensajes de una queue
   */
  async consume(
    queueName: string,
    callback: (msg: Message | null) => Promise<void>,
    options: any = {}
  ): Promise<void> {
    if (!this.channel) throw new Error('Canal RabbitMQ no inicializado');

    // Configurar prefetch (cuántos mensajes procesar a la vez)
    await this.channel.prefetch(1);

    await this.channel.consume(
      queueName,
      async (msg: Message | null) => {
        try {
          await callback(msg);
          if (msg) {
            this.channel!.ack(msg);
          }
        } catch (error) {
          console.error('❌ Error procesando mensaje:', error);
          if (msg) {
            // Re-encolar el mensaje si falla (nack sin requeue para dead letter)
            this.channel!.nack(msg, false, false);
          }
        }
      },
      { noAck: false, ...options }
    );
  }

  /**
   * Publicar mensaje a un exchange (fanout o direct)
   */
  async publish(
    exchangeName: string,
    routingKey: string,
    message: any,
    options: any = {}
  ): Promise<boolean> {
    if (!this.channel) {
      console.error('❌ Canal RabbitMQ no inicializado');
      return false;
    }

    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      const result = this.channel.publish(exchangeName, routingKey, messageBuffer, {
        contentType: 'application/json',
        persistent: true,
        ...options,
      });

      if (result) {
        console.log(`📤 Mensaje publicado a exchange '${exchangeName}' con routing key '${routingKey}'`);
      } else {
        console.warn(`⚠️  Buffer lleno - mensaje no publicado`);
      }

      return result;
    } catch (error) {
      console.error('❌ Error publicando mensaje:', error);
      return false;
    }
  }

  /**
   * Desconectar de RabbitMQ
   */
  async disconnect(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.isConnected = false;
      console.log('✅ Desconectado de RabbitMQ');
    } catch (error) {
      console.error('❌ Error desconectando de RabbitMQ:', error);
    }
  }

  /**
   * Verificar si está conectado
   */
  isReady(): boolean {
    return this.isConnected;
  }

  /**
   * Obtener el canal (para operaciones avanzadas)
   */
  getChannel(): AMQPChannel | null {
    return this.channel;
  }
}

// Exportar instancia singleton
export default new RabbitMQService(
  process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'
);
