import { useEffect, useId, useMemo, useState } from 'react';
import { type DiagramParamsBase } from '../types';

export const useSvgDiagramMarkup = ({ lang, path, chart }: DiagramParamsBase) => {
  const id = useId();
  const [svg, setSvg] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const krokiApiUrl = useMemo(() => {
    // For Mermaid, skip API call (render client-side)
    if (lang === 'mermaid') return '';

    if (path === '') {
      throw new Error('path is required');
    }

    const params = new URLSearchParams({ lang, path });

    return `/api/diagram?${params.toString()}`;
  }, [lang, path]);

  // Fetch SVG from Kroki for non-Mermaid diagrams
  useEffect(() => {
    if (krokiApiUrl === '') return;

    const fetchSvg = async () => {
      setIsLoading(true);
      const response = await fetch(krokiApiUrl).then(async (res) => {
        if (!res.ok) throw new Error(`Diagram fetch failed: ${res.status}`);

        return res.text();
      });

      setSvg(response);
      setIsLoading(false);
    };

    fetchSvg().catch(() => {
      console.error('Error while fetching diagram');
      setIsLoading(false);
    });
  }, [krokiApiUrl]);

  // Render Mermaid diagrams client-side
  useEffect(() => {
    if (lang !== 'mermaid') return;

    const renderMermaid = async () => {
      const { default: mermaid } = await import('mermaid');

      try {
        setIsLoading(true);

        // Fetch Mermaid content from file if path is provided
        let mermaidContent = chart;

        if (path) {
          const params = new URLSearchParams({ lang, path });
          const response = await fetch(`/api/diagram?${params.toString()}`);

          if (!response.ok) throw new Error(`Failed to fetch Mermaid file: ${response.status}`);

          mermaidContent = await response.text();
        }

        if (!mermaidContent) {
          setIsLoading(false);

          return;
        }

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          fontFamily: 'inherit',
          themeCSS: 'margin: 1.5rem auto 0;',
          theme: 'default',
        });

        const { svg: mermaidSvg } = await mermaid.render(id, mermaidContent.replaceAll('\\n', '\n'));

        setSvg(mermaidSvg);
        setIsLoading(false);
      } catch (error) {
        console.error('Error while rendering mermaid', error);
        setIsLoading(false);
      }
    };

    renderMermaid().catch(() => {
      console.error('Error while rendering mermaid');
    });
  }, [lang, path, chart, id]);

  return { svg, isLoading };
};
