import express from 'express';
import multer from 'multer';
import cors from 'cors';
import mysql from 'mysql2/promise';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

// 1. Conexão com o Supabase (para guardar as fotos)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

// 2. Conexão com o MySQL do XAMPP (para guardar os dados dos doces)
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// ROTA 1: Cadastrar novo doce (usada na página administrativa)
app.post('/produtos', upload.single('foto'), async (req, res) => {
  try {
    const { nome, descricao, preco } = req.body;
    const arquivo = req.file;

    if (!arquivo) {
      return res.status(400).json({ erro: 'Selecione uma imagem do doce.' });
    }

    // Sobe a foto para o bucket 'imagens' no Supabase
    const nomeArquivo = `${Date.now()}-${arquivo.originalname.replace(/\s+/g, '-')}`;
    const { error: uploadError } = await supabase.storage
      .from('imagens')
      .upload(nomeArquivo, arquivo.buffer, {
        contentType: arquivo.mimetype,
      });

    if (uploadError) throw uploadError;

    // Pega o link público da foto
    const { data: urlData } = supabase.storage
      .from('imagens')
      .getPublicUrl(nomeArquivo);

    const imagemUrl = urlData.publicUrl;

    // Salva nome, descrição, preço e o link da imagem no MySQL do XAMPP
    const [resultado] = await db.execute(
      'INSERT INTO produtos (nome, descricao, preco, imagem_url) VALUES (?, ?, ?, ?)',
      [nome, descricao, preco, imagemUrl]
    );

    res.status(201).json({
      mensagem: 'Doce cadastrado com sucesso!',
      id: resultado.insertId,
      imagem_url: imagemUrl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao cadastrar produto: ' + err.message });
  }
});

// ROTA 2: Listar todos os doces (usada na vitrine do site)
app.get('/produtos', async (req, res) => {
  try {
    const [produtos] = await db.execute('SELECT * FROM produtos ORDER BY id DESC');
    res.json(produtos);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});
