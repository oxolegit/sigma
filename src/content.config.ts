import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const formula = z.object({ title: z.string(), tex: z.string(), note: z.string().optional() });

/**
 * Курс — YAML с оглавлением. Оглавление — единственный источник названий уроков
 * и параграфов: в нём перечислены и уже написанные, и запланированные уроки.
 */
const courses = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/courses' }),
  schema: z.object({
    title: z.string(),
    source: z.string().optional(),
    description: z.string().optional(),
    subject: z.string(),
    semester: z.string().optional(),
    /** Курс-заглушка для каталога: метка «пример», без страниц. */
    example: z.boolean().default(false),
    /** Плановое число лабораторий — только для заглушек; у настоящего курса считается по урокам. */
    labs: z.number().int().nonnegative().optional(),
    /** Как называть разделы оглавления: «Глава», «Модуль». */
    chapterLabel: z.string().default('Глава'),
    /**
     * Литература курса. Уроки ссылаются на неё по id (refs во frontmatter);
     * на сайте — блок «Литература» в уроке и список на странице курса.
     */
    literature: z.array(z.object({
      id: z.string(),
      /** Библиографическое описание: автор, название, издание, город, издательство, год. */
      cite: z.string(),
      /** Страница издания (каталог, издательство), по которой сверены выходные данные. */
      url: z.url().optional(),
      /** Как читать ссылки: например, что главы нумеруются сквозь оба тома. */
      note: z.string().optional(),
    })).default([]),
    chapters: z.array(z.object({
      /** Номер главы; у «Дополнений» его нет. */
      n: z.number().optional(),
      title: z.string(),
      lessons: z.array(z.object({
        n: z.number().int().positive(),
        title: z.string(),
        ref: z.string().optional(),
        /** Формулы для шпаргалки, пока урок не написан. Когда урок появится, они переезжают в его frontmatter. */
        formulas: z.array(formula).default([]),
      })),
    })),
  }),
});

/**
 * Урок — MDX в папке курса: src/content/lessons/<курс>/<номер>-<slug>.mdx.
 * Название и параграф берутся из оглавления курса по номеру n.
 */
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    n: z.number().int().positive(),
    minutes: z.number().optional(),
    lead: z.string().optional(),
    ask: z.array(z.string()).default([]),
    formulas: z.array(formula).default([]),
    /** Где это в литературе курса: source — id из literature курса, where — глава или параграф. */
    refs: z.array(z.object({ source: z.string(), where: z.string() })).default([]),
  }),
});

/**
 * Пробная контрольная курса — MDX: src/content/exams/<курс>.mdx.
 * Самостоятельные работы — src/content/exams/<курс>/sr<номер>.mdx, страница /<курс>/sr/<номер>/.
 */
const exams = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/exams' }),
  schema: z.object({
    title: z.string(),
    scope: z.string().optional(),
    lead: z.string().optional(),
    /** Номер самостоятельной работы; у пробной контрольной его нет. */
    n: z.number().int().positive().optional(),
    /** Уроки курса, которые покрывает самостоятельная. */
    lessons: z.array(z.number().int().positive()).default([]),
    practiceHref: z.string().startsWith('/').optional(),
  }),
});

/**
 * Всё о формуле — для попапа по клику: src/content/formulas/<курс>.yaml со списком items.
 * Формула на странице узнаётся по TeX: если нормализованный TeX выносной формулы содержит одну из строк match.
 * display — та же формула с метками символов \htmlData{s=ключ}{…}: наведение на символ подсвечивает строку в таблице.
 */
const formulas = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/formulas' }),
  schema: z.object({
    items: z.array(z.object({
      id: z.string(),
      title: z.string(),
      match: z.array(z.string()).min(1),
      display: z.string().optional(),
      /** Смысл одной-двумя фразами. */
      meaning: z.string(),
      symbols: z.array(z.object({ s: z.string(), tex: z.string(), text: z.string(), unit: z.string().optional() })).default([]),
      /** Когда применять и где перестаёт работать. */
      when: z.string().optional(),
      derivation: z.array(z.object({ note: z.string().optional(), tex: z.string().optional() })).default([]),
      source: z.string().optional(),
      example: z.string().optional(),
    })),
  }),
});

/**
 * Подготовка к самостоятельной — YAML: src/content/preps/<курс>/sr<номер>.yaml, страница /<курс>/prep/<номер>/.
 * План по дням (шаги ссылаются на уроки по номеру или на саму работу) и формулы, которые на работе не дадут.
 */
const preps = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/preps' }),
  schema: z.object({
    /** Номер самостоятельной, к которой готовит. */
    work: z.number().int().positive(),
    title: z.string(),
    lead: z.string(),
    days: z.array(z.object({
      title: z.string(),
      minutes: z.number().int().positive(),
      steps: z.array(z.object({
        text: z.string(),
        /** Урок курса по номеру — ссылка строится по оглавлению. */
        lesson: z.number().int().positive().optional(),
        /** Ссылка на самостоятельную или шпаргалку курса. */
        to: z.enum(['sr', 'sheet']).optional(),
      })).min(1),
    })).min(1),
    /** Выучить наизусть — по группам. */
    memorize: z.array(z.object({ title: z.string(), items: z.array(formula).min(1) })).min(1),
  }),
});

export const collections = { courses, lessons, exams, formulas, preps };
