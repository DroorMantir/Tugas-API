import { useEffect, useState } from "react";
import "./App.css";

interface PokemonData {
  name: string;
  image: string;
}

export default function App() {
  const [pokemonList, setPokemonList] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [pokemons, setPokemons] = useState<PokemonData[]>([]);
  const [error, setError] = useState("");

  // Ambil daftar Pokemon + Starter
  useEffect(() => {
    const fetchData = async () => {
      const listRes = await fetch("https://pokeapi.co/api/v2/pokemon?limit=2000");
      const listData = await listRes.json();
      setPokemonList(listData.results.map((p: any) => p.name));

      // Starter Pokémon Default
      const starter = ["pikachu", "bulbasaur", "charmander"];
      const starterData = await Promise.all(
        starter.map(async (name) => {
          const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
          const data = await res.json();

          const image =
            data.sprites.other?.["official-artwork"]?.front_default ||
            data.sprites.front_default ||
            data.sprites.other?.home?.front_default ||
            "";

          return { name, image };
        })
      );

      setPokemons(starterData);
    };

    fetchData();
  }, []);

  // Filter suggestion
  const suggestions = pokemonList.filter((name) =>
    name.toLowerCase().includes(search.toLowerCase())
  );

  // Tambah Pokémon
  const addPokemon = async () => {
    const name = search.toLowerCase().trim();
    setError("");

    if (!pokemonList.includes(name)) {
      setError("❌ Pokémon tidak ditemukan!");
      return;
    }

    if (pokemons.some((p) => p.name === name)) {
      setError("❌ Pokémon sudah ada di list!");
      return;
    }

    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    const data = await res.json();

    // Pilih gambar terbaik (menghindari gambar kecil/jelek)
    const image =
      data.sprites.other?.["official-artwork"]?.front_default ||
      data.sprites.other?.home?.front_default ||
      data.sprites.front_default ||
      "";

    if (!image) {
      setError("❌ Pokémon ini tidak punya gambar valid!");
      return;
    }

    setPokemons((prev) => [...prev, { name, image }]);
    setSearch("");
  };

  // Hapus Pokémon
  const removePokemon = (name: string) => {
    setPokemons((prev) => prev.filter((p) => p.name !== name));
  };

  return (
    <div className="container">
      <h1 className="title">Pokédex Mini</h1>

      <div className="input-container">
        <input
          className="input"
          placeholder="Cari Pokémon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="button" onClick={addPokemon}>
          Tambah
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {search && (
        <ul className="suggestion-box">
          {suggestions.slice(0, 10).map((name) => (
            <li
              key={name}
              className="suggestion-item"
              onClick={() => setSearch(name)}
            >
              {name}
            </li>
          ))}
        </ul>
      )}

      <div className="grid">
        {pokemons.map((p) => (
          <div key={p.name} className="card">
            <img src={p.image} alt={p.name} />
            <p className="label">{p.name}</p>
            <button className="remove-button" onClick={() => removePokemon(p.name)}>
              Hapus
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
