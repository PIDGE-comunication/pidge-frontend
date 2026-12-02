import ReactMarkdown from 'react-markdown';

import estilos from './markdown.module.css';

/**
 * Corpo do comunicado. HTML escrito no texto aparece como texto (sem
 * `rehype-raw`), e links `javascript:` são descartados pelo `urlTransform`
 * padrão: quem escreve o comunicado não injeta script em quem lê.
 */
export function Markdown({ texto }: { texto: string }) {
  return (
    <div className={estilos.markdown}>
      <ReactMarkdown
        components={{
          // O título da página já é o h1; o texto começa um nível abaixo.
          h1: 'h2',
          a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {texto}
      </ReactMarkdown>
    </div>
  );
}
