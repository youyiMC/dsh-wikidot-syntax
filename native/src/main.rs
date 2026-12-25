use ftml::data::{PageInfo, PageRef, ScoreValue};
use ftml::includes::{FetchedPage, IncludeRef, Includer};
use ftml::layout::Layout;
use ftml::render::Render;
use ftml::render::html::HtmlRender;
use ftml::settings::{WikitextMode, WikitextSettings};
use serde::Deserialize;
use std::borrow::Cow;
use std::collections::HashMap;
use std::convert::Infallible;
use std::error::Error;
use std::io::{self, Read, Write};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Request {
    input: String,
    #[serde(default)]
    include_ast: bool,
    #[serde(default)]
    tags: Vec<String>,
    #[serde(default)]
    includes: HashMap<String, String>,
}

struct MapIncluder<'a> {
    pages: &'a HashMap<String, String>,
}

impl<'t> Includer<'t> for MapIncluder<'_> {
    type Error = Infallible;

    fn include_pages(
        &mut self,
        includes: &[IncludeRef<'t>],
    ) -> Result<Vec<FetchedPage<'t>>, Self::Error> {
        Ok(includes
            .iter()
            .map(|include| {
                let page_ref = include.page_ref();
                let mut candidates = vec![page_ref.page.clone()];
                if let Some(site) = page_ref.site.as_deref() {
                    candidates.push(format!("{site}:{}", page_ref.page));
                    candidates.push(format!("{site}/{}", page_ref.page));
                    candidates.push(format!(":{site}:{}", page_ref.page));
                }
                let content = candidates
                    .iter()
                    .find_map(|candidate| self.pages.get(candidate))
                    .map(|content| Cow::Owned(content.clone()));
                FetchedPage {
                    page_ref: page_ref.clone(),
                    content,
                }
            })
            .collect())
    }

    fn no_such_include(&mut self, page_ref: &PageRef) -> Result<Cow<'t, str>, Self::Error> {
        // Keep an unresolved include visible as source instead of silently
        // deleting it; the parser will report the literal block normally.
        Ok(Cow::Owned(format!("[[include {page_ref}]]")))
    }
}

fn run() -> Result<(), Box<dyn Error>> {
    let mut raw = String::new();
    io::stdin().read_to_string(&mut raw)?;
    let Request {
        input: mut text,
        include_ast,
        tags,
        includes,
    } = serde_json::from_str(&raw)?;

    let page_info = PageInfo {
        page: Cow::Borrowed("wikidot-syntax-check"),
        category: None,
        site: Cow::Borrowed("wikidot"),
        title: Cow::Borrowed("Wikidot syntax check"),
        alt_title: None,
        score: ScoreValue::Integer(0),
        tags: tags.iter().map(|tag| Cow::Owned(tag.clone())).collect(),
        language: Cow::Borrowed("en"),
    };

    let mut settings = WikitextSettings::from_mode(WikitextMode::Page, Layout::Wikidot);
    // Wikidot prefixes user-supplied IDs with "u-" when rendering for isolation.
    settings.isolate_user_ids = true;

    if !includes.is_empty() {
        // Include expansion is explicitly driven by caller-provided page
        // contents. With no map, keep the old literal/include-warning behavior.
        let (expanded, _pages) = ftml::include(
            &text,
            &settings,
            MapIncluder { pages: &includes },
            || unreachable!(),
        )
        .unwrap_or_else(|never| match never {});
        text = expanded;
    }
    ftml::preprocess(&mut text);
    let tokens = ftml::tokenize(&text);

    let (tree, errors) = ftml::parse(&tokens, &page_info, &settings).into();
    let rendered = HtmlRender.render(&tree, &page_info, &settings);

    let mut response = serde_json::Map::new();
    response.insert("html".into(), rendered.body.into());
    response.insert("warnings".into(), serde_json::to_value(&errors)?);
    if include_ast {
        response.insert("ast".into(), serde_json::to_value(&tree)?);
    }

    let stdout = io::stdout();
    let mut stdout = stdout.lock();
    serde_json::to_writer(&mut stdout, &serde_json::Value::Object(response))?;
    stdout.write_all(b"\n")?;
    Ok(())
}

fn main() {
    if let Err(error) = run() {
        eprintln!("wikidot-ftml: {error}");
        std::process::exit(1);
    }
}
