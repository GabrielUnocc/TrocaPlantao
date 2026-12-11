const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const usuariosRoutes = require('./routes/usuarios');
const trocasRoutes = require('./routes/trocas');
const configRoutes = require('./routes/config');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensagem: 'API do TrocaPlantão funcionando' });
});

app.use('/auth', authRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/trocas', trocasRoutes);
app.use('/config', configRoutes);

// rota que nao existe
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// erro inesperado
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erro: 'Erro interno no servidor' });
});

const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
  console.log(`API rodando na porta ${PORTA}`);
});
