import mongoose from 'mongoose';
import dns from 'node:dns';

const DEFAULT_DNS_SERVERS = ['1.1.1.1', '8.8.8.8'];

export async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');

  const options = {
    serverSelectionTimeoutMS: Number(process.env.MONGODB_TIMEOUT_MS) || 10000,
  };

  if (process.env.MONGODB_URI.startsWith('mongodb+srv://')) {
    const localServers = dns.getServers();
    const servers = process.env.MONGODB_DNS_SERVERS
      ? process.env.MONGODB_DNS_SERVERS.split(',').map((server) => server.trim()).filter(Boolean)
      : DEFAULT_DNS_SERVERS;

    try {
      dns.setServers(servers);
      await mongoose.connect(process.env.MONGODB_URI, options);
    } catch (error) {
      if (error?.code !== 'EBADRESP' && error?.cause?.code !== 'EBADRESP') throw error;
      dns.setServers(localServers);
      await mongoose.connect(process.env.MONGODB_URI, options);
    }
  } else {
    await mongoose.connect(process.env.MONGODB_URI, options);
  }

  console.log('Connected to MongoDB');
}
