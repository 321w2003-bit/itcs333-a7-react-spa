import { useEffect, useState } from 'react';

function ItemList({ items, onSelect }) {
  return (
    <section>
      <h2>Items List</h2>
      {items.length === 0 ? (
        <p>No items found.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => onSelect(item)}>
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ItemDetails({ item, onBack }) {
  if (!item) return null;

  return (
    <section>
      <h2>Item Details</h2>
      <p>Name: {item.name}</p>
      <p>Price: ${Number(item.price).toFixed(2)}</p>
      <button type="button" onClick={onBack}>
        Back to Items
      </button>
    </section>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Please enter an item name.');
      return;
    }

    setError('');

    try {
      await onAdd(trimmedName);
      setName('');
    } catch {
      setError('Failed to add item. Please try again.');
    }
  }

  return (
    <section>
      <h2>Add New Item</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="item-name">Name</label>
        <input
          id="item-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <button type="submit">Add Item</button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchItems() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/items');

        if (!response.ok) {
          throw new Error('Failed to load items.');
        }

        const data = await response.json();
        setItems(data);
      } catch {
        setError('Error: Failed to load items.');
      } finally {
        setLoading(false);
      }
    }

    fetchItems();
  }, []);

  async function handleAdd(name) {
    const response = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      throw new Error('Failed to add item.');
    }

    const newItem = await response.json();
    setItems((currentItems) => [...currentItems, newItem]);
  }

  if (loading) {
    return <p role="status">Loading...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <main>
      <h1>Items</h1>

      {selectedItem ? (
        <ItemDetails
          item={selectedItem}
          onBack={() => setSelectedItem(null)}
        />
      ) : (
        <>
          <ItemList items={items} onSelect={setSelectedItem} />
          <AddItemForm onAdd={handleAdd} />
        </>
      )}
    </main>
  );
}
