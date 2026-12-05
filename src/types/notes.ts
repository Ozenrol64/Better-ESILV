export type Evaluation = {
    code: string;
    nom: string;
    grade: number | null;
    moyennePromo: number | null;
    bareme: number | null;
};

export type Matiere = {
    code: string;
    nom: string;
    moyenne: number | null;
    moyennePromo: number | null;
    evaluations: Evaluation[];
};

export type Unite = {
    nom : string;
    matieres: Matiere[];
    moyenne: number | null;
    moyennePromo: number | null;
};

