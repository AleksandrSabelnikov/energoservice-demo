'use client'
export default function ErrorPage({reset}:{reset:()=>void}){return <article className="inner section"><small>Ошибка загрузки</small><h1 className="pageTitle">Не удалось открыть материал</h1><button className="solid" onClick={reset}>Повторить →</button></article>}
