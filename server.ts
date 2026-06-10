import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON bodies
  app.use(express.json({ limit: '10mb' }));

  // Database file path
  const dbPath = path.join(process.cwd(), 'src', 'data', 'products.json');

  // Helper to read products
  const readProducts = () => {
    try {
      if (fs.existsSync(dbPath)) {
        const fileContent = fs.readFileSync(dbPath, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch (err) {
      console.error('Error reading database file, using empty default:', err);
    }
    return [];
  };

  // Helper to write products
  const writeProducts = (products: any[]) => {
    try {
      // Ensure folder exists
      const dir = path.dirname(dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(dbPath, JSON.stringify(products, null, 2), 'utf-8');
      return true;
    } catch (err) {
      console.error('Error writing to database file:', err);
      return false;
    }
  };

  // API Endpoints
  app.get('/api/products', (req, res) => {
    const products = readProducts();
    res.json(products);
  });

  app.post('/api/products', (req, res) => {
    try {
      const products = readProducts();
      const newProduct = {
        ...req.body,
        id: req.body.id || 'product-' + Date.now(),
        createdAt: new Date().toISOString()
      };
      products.push(newProduct);
      writeProducts(products);
      res.status(201).json(newProduct);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao criar incenso/vela: ' + error.message });
    }
  });

  app.put('/api/products/:id', (req, res) => {
    try {
      const { id } = req.params;
      const products = readProducts();
      const index = products.findIndex((p: any) => p.id === id);

      if (index === -1) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      // Update fields
      products[index] = {
        ...products[index],
        ...req.body,
        id // lock id
      };

      writeProducts(products);
      res.json(products[index]);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao atualizar produto: ' + error.message });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    try {
      const { id } = req.params;
      const products = readProducts();
      const filtered = products.filter((p: any) => p.id !== id);

      if (products.length === filtered.length) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      writeProducts(filtered);
      res.json({ success: true, message: 'Produto removido com sucesso' });
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao remover produto: ' + error.message });
    }
  });

  // Serve static assets from src/assets (or generated images)
  app.use('/src/assets', express.static(path.join(process.cwd(), 'src', 'assets')));

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
