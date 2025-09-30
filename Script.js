$(document).ready(function () {
  const btn = ["%", "CE", "C", "⌫",
    "7", "8", "9", "X",
    "4", "5", "6", "-",
    "1", "2", "3", "+",
    "+/-", "0", ",", "="
  ];

  const btns = $("#botoes");
  let valor = "";

  btn.forEach(texto => {
    //Transforma o Array em botões e captura seus textos em eventos
    const botao = $("<button></button>");
    botao.text(texto);
    botao.addClass("btn");
    //define os botoes em classes
    if (!isNaN(texto)) {
      botao.addClass("numero");
    } else if (["+", "-", "X", "/", "%"].includes(texto)) {
      botao.addClass("operador");
    } else {
      botao.addClass("funcao");
    }

    if (texto === "=") botao.addClass("igual");
    botao.on("click", function () {
      if (valor === "Erro") valor = "";
      if ($(this).hasClass("numero")) {
        valor += texto;
      } else if ($(this).hasClass("operador")) {
        if (/[\+\-X\%\/]$/.test(valor)) {
          valor = valor.slice(0, -1) + texto;
        } else {
          valor += texto;
        }
      }
      //Determina as funções dos botões não numéricos
      switch (texto) {
        case "=":
          calcular();
          break;
        case "CE":
          valor = valor.slice(0, -1);
          atualizarDisplay();
          break;
        case "C":
          valor = "";
          atualizarDisplay();
          break;
        case "⌫":
          valor = valor.slice(0, -1);
          atualizarDisplay();
          break;
        case "+/-":
          valor = alternarSinal(valor);
          atualizarDisplay();
          break;
          //Aceita tanto vírgula quanto ponto para decimal
        case ",":
        case ".":
          let numeros = valor.split(/[\+\-X\/]/);
          let numeroFinal = numeros[numeros.length - 1];
          if (!numeroFinal.includes(",")) {
            valor += numeroFinal === "" ? "0," : ","; //caso não tenha número antes da vírgula, adiciona 0
            atualizarDisplay();
          }
          break;
        default:
          atualizarDisplay();
          break;
      }
      atualizarDisplay();
    });
    btns.append(botao);
  });

  $(document).on("keyup", function (e) {
    if (valor === "Erro") valor = "";
    let tecla = e.key;
    //valida para aceitar apenas números
    if (/^[0-9]$/.test(tecla)) {
      valor += tecla;
      atualizarDisplay();
      //valida para aceitar apenas os operadores
    } else if (["+", "-", "X", "/", "%"].includes(tecla)) {
        //impede dois operadores seguidos
      if (/[\+\-X\/]$/.test(valor)) {
        valor = valor.slice(0, -1) + tecla;
      } else {
        valor += tecla;
      }
      atualizarDisplay();
    }
    //Define as funções das teclas não numéricas
    switch (tecla) {
      case "Enter":
      case "=":
        calcular();
        break;
      case "Backspace":
        valor = valor.slice(0, -1);
        atualizarDisplay();
        break;
      case "Escape":
        valor = "";
        atualizarDisplay();
        break;
        //mesmo processo que descrito para as teclas virtuais
      case ",":
      case ".":
        let numeros = valor.split(/[\+\-X\/]/);
        let numeroFinal = numeros[numeros.length - 1];
        if (!numeroFinal.includes(",")) {
          valor += numeroFinal === "" ? "0," : ",";
          atualizarDisplay();
        }
        break;
    }
  });

  function atualizarDisplay() {
    //espaço antes de valor para ajustar o texto à direita
    $("#display").text(valor ? " " + valor : "");
    $("#visor-secundario").text(valor);
  }

  function calcular() {
    try {
        //trata expressões com porcentagem
      if (valor.includes("%")) {
        let resultado = tratarPorcentagem(valor);
        //caso retorne infinito, reescreve o display com "Erro"
        if (!Number.isFinite(resultado)) {
          valor = "Erro";
          atualizarDisplay();
          return;
        }
        adicionarHistorico(valor, resultado)
        //altera ponto por vírgula no resultado
        valor = String(resultado).replace(".", ",");
        atualizarDisplay();
        return;
      }
      //Altera X por * e vírgula por ponto para cálculo
      let expressao = valor.replace(/X/g, "*").replace(/,/g, ".");
      let resultado = eval(expressao);
      //Limita o resultado a 6 casas decimais para não estourar o display
      resultado = parseFloat(resultado.toFixed(6));
      //alteração comentada anteriormente
      if (!Number.isFinite(resultado)) {
        valor = "Erro";
        atualizarDisplay();
        return;
      }
      adicionarHistorico(valor, resultado);
      valor = String(resultado).replace(".", ",");
      atualizarDisplay();
    } catch (e) {
      valor = "Erro";
      atualizarDisplay();
    }
  }

  function tratarPorcentagem(expressao) {
    let conta = expressao.replace(/X/g, "*").replace(/,/g, ".").replace(/\s+/g, "");//remove espaços
    let partes = conta.split(/([\+\-\*\/])/);
    for (let i = 0; i < partes.length; i++) {
      if (partes[i].includes("%")) {
        //recebe o numero sem a porcentagem
        let bruto = partes[i].replace("%", "");
        //recebe o valor decimal da porcentagem
        let decimal = parseFloat(bruto) / 100;
        //recebe o operador anterior ao valor com porcentagem
        let operador = partes[i - 1];
        //recebe  o valor sobre qual a porcentagem se trata
        let baseIdx = i - 2;
        //converte o valor base para float ou NaN caso não exista
        let base = baseIdx >= 0 ? parseFloat(partes[baseIdx]) : NaN;
        //trata possíveis erros, se há número antes da porcentagem, se o valor base é NaN ou se o operador é inválido
        if (baseIdx < 0 || isNaN(base) || ["+", "-", "*", "/"].indexOf(operador) === -1) {
          partes.splice(i, 1, String(decimal));
          continue;
        }
        //realiza o cálculo conforme o operador
        let resultado;
        switch (operador) {
          case "+": resultado = base + (base * decimal); break;
          case "-": resultado = base - (base * decimal); break;
          case "*": resultado = base * decimal; break;
          case "/": resultado = base / decimal; break;
          default: resultado = base;
        }
        //remove valores já calculados para caso de múltiplas porcentagens na expressão
        partes.splice(baseIdx, 3, String(resultado));
        i = baseIdx;
      }
    }
    //unifica a expressão novamente, mas sem as % já calculadas
    let finalExpr = partes.join("");
    return eval(finalExpr);
  }

  function adicionarHistorico(expressao, resultado) {
    let exprFormatada = expressao.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ",");
    let resultadoFormatado = String(resultado).replace(".", ",");
    let item = $("<li></li>").text(`${exprFormatada} = ${resultadoFormatado}`);
    $("#historico-lista").prepend(item);
  }

 function alternarSinal(valor) {
  if (!valor) return valor;

  let numeros = valor.split(/([\+\-X\/])/);
  //recebe o ultimo número da expressão
  let ultimo = numeros.pop();

  if (ultimo === "") return valor;

  if (ultimo.startsWith("-")) {
    ultimo = ultimo.substring(1);
  } else {
    ultimo = "-" + ultimo;
  }
  //reinsere o último número alterado na expressão
  numeros.push(ultimo);
  return numeros.join("");
}
});
