import styles from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={styles.kartu}>
      <h3>{nama}</h3>
      <p>
        {kode} · {sks} SKS
      </p>
    </article>
  );
}