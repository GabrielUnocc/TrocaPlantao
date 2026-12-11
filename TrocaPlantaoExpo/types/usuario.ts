// Contrato de dados do usuário (aula de API: "o tipo explicita o contrato de dados")

export type Perfil = 'colaborador' | 'gestor';

export type Usuario = {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  perfil: Perfil;
  equipe: string;
  nivel: string;
};

export type UsuarioResumo = Pick<Usuario, 'id' | 'nome' | 'matricula' | 'nivel' | 'equipe'>;

export type LoginResposta = {
  token: string;
  usuario: Usuario;
};

export type CadastroDados = {
  nome: string;
  matricula: string;
  email: string;
  senha: string;
  equipe: string;
  nivel: string;
};
