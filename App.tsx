
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

// 1. Types
type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

// 2. Budget initial
const BUDGET = 200;

const depensesInitiales: Depense[] = [
  {
    id: 1,
    libelle: 'Cahier',
    montant: 35,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 2,
    libelle: 'Transport',
    montant: 20,
    categorie: 'Transport',
    validee: false,
  },
  {
    id: 3,
    libelle: 'Livre',
    montant: 120,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 4,
    libelle: 'Café',
    montant: 15,
    categorie: 'Vie',
    validee: false,
  },
];

export default function App() {
  // 3. States
  const [depenses, setDepenses] =
    useState<Depense[]>(depensesInitiales);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] =
    useState<Categorie>('Cours');

  const [erreur, setErreur] = useState('');
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>(
    'Toutes'
  );

  const [idModification, setIdModification] =
    useState<number | null>(null);

  const [prochainId, setProchainId] = useState(5);

  // 4. Statistiques
  const total = depenses.reduce(
    (somme, item) => somme + item.montant,
    0
  );

  const totalValide = depenses
    .filter(item => item.validee)
    .reduce((somme, item) => somme + item.montant, 0);

  const totalAttente = depenses
    .filter(item => !item.validee)
    .reduce((somme, item) => somme + item.montant, 0);

  const restant = BUDGET - total;

  // 5. Ajouter ou modifier une dépense
  const enregistrerDepense = () => {
    const nom = libelle.trim();
    const montantNormalise = montant.trim().replace(',', '.');

    if (nom === '') {
      setErreur('Veuillez saisir un libellé.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(montantNormalise)) {
      setErreur('Montant invalide : maximum 2 chiffres après la virgule.');
      return;
    }

    const valeur = Number(montantNormalise);

    if (!Number.isFinite(valeur) || valeur <= 0) {
      setErreur('Le montant doit être supérieur à 0.');
      return;
    }

    if (idModification !== null) {
      setDepenses(depenses.map(item =>
        item.id === idModification
          ? {
              ...item,
              libelle: nom,
              montant: valeur,
              categorie: categorie,
            }
          : item
      ));

      setIdModification(null);
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId,
        libelle: nom,
        montant: valeur,
        categorie: categorie,
        validee: false,
      };

      setDepenses([...depenses, nouvelleDepense]);
      setProchainId(prochainId + 1);
    }

    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  // 6. Modifier une dépense
  const modifierDepense = (item: Depense) => {
    setLibelle(item.libelle);
    setMontant(String(item.montant));
    setCategorie(item.categorie);
    setIdModification(item.id);
    setErreur('');
  };

  // 7. Annuler la modification
  const annulerModification = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setIdModification(null);
    setErreur('');
  };

  // 8. Changer le statut
  const changerStatut = (id: number) => {
    setDepenses(depenses.map(item =>
      item.id === id
        ? { ...item, validee: !item.validee }
        : item
    ));
  };

  // 9. Supprimer une dépense
  const supprimerDepense = (id: number) => {
    setDepenses(depenses.filter(item => item.id !== id));

    if (idModification === id) {
      annulerModification();
    }
  };

  // 10. Filtrage de la liste
  const depensesFiltrees = depenses.filter(item => {
    if (filtre === 'En attente') {
      return !item.validee;
    }

    return true;
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>
        Gestion des dépenses étudiantes
      </Text>

      {/* Statistiques */}
      <View style={styles.statistiques}>
        <View style={styles.carteStat}>
          <Text style={styles.statLabel}>Budget</Text>
          <Text style={styles.statValeur}>{BUDGET} MAD</Text>
        </View>

        <View style={styles.carteStat}>
          <Text style={styles.statLabel}>Dépenses</Text>
          <Text style={styles.statValeur}>{total} MAD</Text>
        </View>

        <View style={styles.carteStat}>
          <Text style={styles.statLabel}>Validées</Text>
          <Text style={styles.statValeur}>{totalValide} MAD</Text>
        </View>

        <View style={styles.carteStat}>
          <Text style={styles.statLabel}>En attente</Text>
          <Text style={styles.statValeur}>{totalAttente} MAD</Text>
        </View>

        <View style={styles.carteStat}>
          <Text style={styles.statLabel}>Restant</Text>
          <Text
            style={[
              styles.statValeur,
              restant < 0 && styles.depassement,
            ]}
          >
            {restant} MAD
          </Text>
        </View>

        <View style={styles.carteStat}>
          <Text style={styles.statLabel}>Nombre</Text>
          <Text style={styles.statValeur}>
            {depenses.length}
          </Text>
        </View>
      </View>

      {restant < 0 && (
        <Text style={styles.avertissement}>
          Attention : budget dépassé de {Math.abs(restant)} MAD !
        </Text>
      )}

      {/* Formulaire */}
      <View style={styles.formulaire}>
        <Text style={styles.titreSection}>
          {idModification !== null
            ? 'Modifier une dépense'
            : 'Ajouter une dépense'}
        </Text>

        <Text style={styles.label}>Libellé</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : Cahier"
          value={libelle}
          onChangeText={setLibelle}
        />

        <Text style={styles.label}>Montant (MAD)</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : 35"
          value={montant}
          onChangeText={setMontant}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Catégorie</Text>
        <View style={styles.categories}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(cat => (
            <Pressable
              key={cat}
              onPress={() => setCategorie(cat)}
              style={[
                styles.boutonCategorie,
                categorie === cat && styles.categorieActive,
              ]}
            >
              <Text
                style={[
                  styles.texteCategorie,
                  categorie === cat && styles.texteCategorieActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        {erreur !== '' && (
          <Text style={styles.erreur}>{erreur}</Text>
        )}

        <Pressable
          style={styles.boutonAjouter}
          onPress={enregistrerDepense}
        >
          <Text style={styles.texteBoutonAjouter}>
            {idModification !== null ? 'Enregistrer les modifications' : 'Ajouter'}
          </Text>
        </Pressable>

        {idModification !== null && (
          <Pressable
            style={styles.boutonAnnuler}
            onPress={annulerModification}
          >
            <Text style={styles.texteBouton}>
              Annuler la modification
            </Text>
          </Pressable>
        )}
      </View>

      {/* Liste et filtres */}
      <Text style={styles.titreListe}>Liste des dépenses</Text>

      <View style={styles.filtres}>
        <Pressable
          onPress={() => setFiltre('Toutes')}
          style={[
            styles.boutonFiltre,
            filtre === 'Toutes' && styles.filtreActif,
          ]}
        >
          <Text
            style={[
              styles.texteFiltre,
              filtre === 'Toutes' && styles.texteFiltreActif,
            ]}
          >
            Toutes
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setFiltre('En attente')}
          style={[
            styles.boutonFiltre,
            filtre === 'En attente' && styles.filtreActif,
          ]}
        >
          <Text
            style={[
              styles.texteFiltre,
              filtre === 'En attente' && styles.texteFiltreActif,
            ]}
          >
            En attente
          </Text>
        </Pressable>
      </View>

      {/* Affichage des dépenses */}
      {depensesFiltrees.length === 0 ? (
        <Text style={styles.messageVide}>
          Aucune dépense à afficher.
        </Text>
      ) : (
        depensesFiltrees.map(item => (
          <View key={item.id} style={styles.carteDepense}>
            <Text style={styles.nomDepense}>{item.libelle}</Text>

            <Text style={styles.info}>
              Montant : {item.montant} MAD
            </Text>

            <Text style={styles.info}>
              Catégorie : {item.categorie}
            </Text>

            <Text style={styles.info}>
              Statut : {item.validee ? 'Validée' : 'En attente'}
            </Text>

            {/* Bouton Valider */}
            <Pressable
              onPress={() => changerStatut(item.id)}
              style={styles.boutonValider}
            >
              <Text style={styles.texteBouton}>
                {item.validee
                  ? 'Remettre en attente'
                  : 'Valider'}
              </Text>
            </Pressable>

            {/* Bouton Modifier */}
            <Pressable
              onPress={() => modifierDepense(item)}
              style={styles.boutonModifier}
            >
              <Text style={styles.texteBouton}>
                Modifier
              </Text>
            </Pressable>

            {/* Bouton Supprimer */}
            <Pressable
              onPress={() =>
                Alert.alert(
                  'Confirmation',
                  'Voulez-vous supprimer cette dépense ?',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    {
                      text: 'Supprimer',
                      style: 'destructive',
                      onPress: () => supprimerDepense(item.id),
                    },
                  ]
                )
              }
              style={styles.boutonSupprimer}
            >
              <Text style={styles.texteBouton}>
                Supprimer
              </Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

// 11. Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },

  contenu: {
    padding: 20,
    paddingTop: 45,
    paddingBottom: 40,
  },

  titre: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2563eb',
    textAlign: 'center',
  },

  sousTitre: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },

  statistiques: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  carteStat: {
    width: '48%',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  statLabel: {
    fontSize: 14,
    color: '#666',
  },

  statValeur: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
    marginTop: 5,
  },

  depassement: {
    color: '#dc2626',
  },

  avertissement: {
    color: '#dc2626',
    fontWeight: 'bold',
    backgroundColor: '#fee2e2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },

  formulaire: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 15,
    marginBottom: 25,
  },

  titreSection: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#111827',
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 7,
    marginTop: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 9,
    padding: 13,
    fontSize: 16,
    backgroundColor: '#fff',
  },

  categories: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },

  boutonCategorie: {
    borderWidth: 1,
    borderColor: '#2563eb',
    borderRadius: 10,
    padding: 12,
    minWidth: '30%',
    alignItems: 'center',
  },

  categorieActive: {
    backgroundColor: '#2563eb',
  },

  texteCategorie: {
    color: '#2563eb',
    fontWeight: 'bold',
  },

  texteCategorieActive: {
    color: 'white',
  },

  erreur: {
    color: '#dc2626',
    marginTop: 10,
    fontWeight: '600',
  },

  boutonAjouter: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },

  texteBoutonAjouter: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },

  boutonAnnuler: {
    backgroundColor: '#6b7280',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 10,
  },

  titreListe: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#111827',
  },

  filtres: {
    flexDirection: 'row',
    marginBottom: 15,
    gap: 10,
  },

  boutonFiltre: {
    padding: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#2563eb',
    backgroundColor: 'white',
  },

  filtreActif: {
    backgroundColor: '#2563eb',
  },

  texteFiltre: {
    color: '#2563eb',
    fontWeight: 'bold',
  },

  texteFiltreActif: {
    color: 'white',
  },

  carteDepense: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
  },

  nomDepense: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 10,
  },

  info: {
    fontSize: 17,
    color: '#111827',
    marginBottom: 10,
  },

  boutonValider: {
    backgroundColor: '#16a34a',
    padding: 12,
    borderRadius: 9,
    marginTop: 8,
    alignItems: 'center',
  },

  boutonModifier: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 9,
    marginTop: 8,
    alignItems: 'center',
  },

  boutonSupprimer: {
    backgroundColor: '#dc2626',
    padding: 12,
    borderRadius: 9,
    marginTop: 8,
    alignItems: 'center',
  },

  texteBouton: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  messageVide: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 17,
    color: '#666',
  },
});
