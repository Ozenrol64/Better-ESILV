export type Note = {
    code: string;
    nom: string;
    grade: number | null;
    moyennePromo: number | null;
};

export type Matiere = {
    code: string;
    nom: string;
    moyenne: number | null;
    moyennePromo: number | null;
    notes: Note[];
};

export type Unite = {
    nom : string;
    matieres: Matiere[];
    moyenne: number | null;
    moyennePromo: number | null;
};

