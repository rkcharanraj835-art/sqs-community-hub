import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db } from "../../../firebase/firebase";

import CrudForm from "./CrudForm";
import CrudCard from "./CrudCard";

function CrudManager({
  title,
  collectionName,
  fields,
}) {
  const emptyData = fields.reduce((acc, field) => {
    acc[field.name] = "";
    return acc;
  }, {});

  const [items, setItems] = useState([]);
  const [showAdd, setShowAdd] = useState(false);

  const [editing, setEditing] = useState(null);

  const [formData, setFormData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const snapshot = await getDocs(collection(db, collectionName));
      setItems(snapshot.docs.map((doc) => ({
        firestoreId: doc.id,
        ...doc.data(),
      })));
    } catch (error) {
      console.error(`Unable to load ${collectionName}.`, error);
      setLoadError(true);
      toast.error(`${title} could not be loaded.`);
    } finally {
      setLoading(false);
    }
  }, [collectionName, title]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const addItem = async () => {
    try {
      const docRef = await addDoc(collection(db, collectionName), formData);
      setItems((current) => [...current, { firestoreId: docRef.id, ...formData }]);
      setFormData(emptyData);
      setShowAdd(false);
      toast.success(`${title} item added.`);
    } catch (error) {
      console.error(`Unable to add item to ${collectionName}.`, error);
      toast.error("The item could not be added. Please try again.");
    }
  };

  const saveItem = async () => {
    try {
      await updateDoc(doc(db, collectionName, editing), formData);
      setItems((current) => current.map((item) => (
        item.firestoreId === editing ? { ...item, ...formData } : item
      )));
      setEditing(null);
      setFormData(emptyData);
      toast.success(`${title} item updated.`);
    } catch (error) {
      console.error(`Unable to update item in ${collectionName}.`, error);
      toast.error("The item could not be updated. Please try again.");
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    try {
      await deleteDoc(doc(db, collectionName, id));
      setItems((current) => current.filter((item) => item.firestoreId !== id));
      toast.success(`${title} item deleted.`);
    } catch (error) {
      console.error(`Unable to delete item from ${collectionName}.`, error);
      toast.error("The item could not be deleted. Please try again.");
    }
  };

  return (
    <div className="min-w-0 p-5 sm:p-8">

      <div className="mb-10 flex items-center justify-between">

        <h1 className="text-3xl font-bold text-white sm:text-4xl">
          {title}
        </h1>

        <button
          onClick={() => {
            setShowAdd(true);
            setEditing(null);
            setFormData(emptyData);
          }}
          className="rounded-xl bg-green-500 px-6 py-3 font-bold text-black"
        >
          + Add
        </button>

      </div>

      {(showAdd || editing) && (
        <CrudForm
          formData={formData}
          setFormData={setFormData}
          fields={fields}
          onSubmit={
            editing ? saveItem : addItem
          }
          onCancel={() => {
            setShowAdd(false);
            setEditing(null);
          }}
          submitText={
            editing ? "Save Changes" : "Create"
          }
        />
      )}

      {loading && <p role="status" className="py-10 text-slate-300">Loading {title.toLowerCase()}…</p>}

      {!loading && loadError && (
        <button
          type="button"
          onClick={loadItems}
          className="rounded-xl border border-white/20 px-5 py-3 font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          Try loading again
        </button>
      )}

      {!loading && !loadError && items.length === 0 && (
        <p className="rounded-2xl border border-white/10 p-8 text-slate-300">
          No {title.toLowerCase()} items have been added yet.
        </p>
      )}

      {!loading && !loadError && <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">

        {items.map((item) => (
          <CrudCard
            key={item.firestoreId}
            item={item}
            fields={fields}
            onEdit={() => {
              setEditing(item.firestoreId);
              setFormData(Object.fromEntries(
                fields.map((field) => [field.name, item[field.name] ?? ""])
              ));
              setShowAdd(false);
            }}
            onDelete={() =>
              deleteItem(item.firestoreId)
            }
          />
        ))}

      </div>}

    </div>
  );
}

export default CrudManager;
